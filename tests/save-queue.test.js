import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SaveQueue } from '../save-queue.js';

test('coalesces rapid edits into the latest immutable snapshot', async () => {
  const writes=[];
  const queue=new SaveQueue(async(id,doc)=>writes.push([id,doc]),()=>{},60000);
  const doc={body:'first'};
  queue.enqueue('a',doc);doc.body='second';queue.enqueue('a',doc);doc.body='later mutation';
  await queue.flush();assert.deepEqual(writes,[['a',{body:'second'}]]);assert.equal(queue.dirty,false);
});

test('serializes edits arriving while a previous write is in flight',async()=>{
  let release;const gate=new Promise(resolve=>release=resolve);const writes=[];
  const queue=new SaveQueue(async(id,doc)=>{writes.push([id,doc]);if(writes.length===1)await gate},()=>{},60000);
  queue.enqueue('a',{body:'first'});const flushing=queue.flush();
  queue.enqueue('a',{body:'newer'});queue.enqueue('b',{body:'other project'});
  release();await flushing;
  assert.deepEqual(writes.map(([,doc])=>doc.body),['first','newer','other project']);assert.equal(queue.dirty,false);
});

test('a failed write retains all edits and retry uses the latest snapshot',async()=>{
  let failing=true;const writes=[];
  const queue=new SaveQueue(async(id,doc)=>{if(failing)throw new Error('disk full');writes.push([id,doc])},()=>{},60000);
  queue.enqueue('a',{body:'first'});queue.enqueue('b',{body:'second'});
  await assert.rejects(queue.flush(),/disk full/);assert.equal(queue.pending.size,2);
  queue.enqueue('a',{body:'revised'});failing=false;await queue.retry();
  assert.deepEqual(writes,[['a',{body:'revised'}],['b',{body:'second'}]]);assert.equal(queue.dirty,false);
});
