import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {SaveQueue} from '../save-queue.js';

async function harness(){
  const html=(await fs.readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script[^>]*>[\s\S]*?<\/script>/g,'');
  const dom=new JSDOM(html,{url:'https://tauri.localhost',runScripts:'outside-only'});
  const {window}=dom;
  Object.defineProperty(window.HTMLElement.prototype,'innerText',{get(){return this.textContent},set(value){this.textContent=value}});
  globalThis.window=window;globalThis.document=window.document;
  const {toHtml,toMarkdown,enableTasks}=await import('../markdown.js');
  let closeHandler,failed=false,destroyed=false;
  const writes=[],messages=[];
  const project=id=>({id,path:`C:/projects/${id}/DOC.md`,revision:'original-'+id,document:{name:id,sections:['Overview','Frontend'],notes:[{id:'imported-document',section:'Overview',type:'Common',title:'Note from '+id,star:false,updatedAt:'',body:'- [ ] A task\n\nContent from '+id}]}});
  const invoke=async(command,args)=>{
    if(command==='load_workspace')return {projects:[project('p1'),project('p2')],errors:[]};
    if(command==='save_project'){
      if(failed)throw new Error('DOC.md changed externally');
      writes.push(structuredClone(args));return 'saved-'+writes.length;
    }
    throw new Error('Unexpected command: '+command);
  };
  Object.assign(window,{toHtml,toMarkdown,enableTasks,SaveQueue,invoke,isTauri:()=>true,open:async()=>null,save:async()=>null,message:async text=>messages.push(text),ask:async()=>false,getCurrentWindow:()=>({onCloseRequested:async handler=>{closeHandler=handler},destroy:async()=>{destroyed=true}}),structuredClone});
  const source=(await fs.readFile(new URL('../app.js',import.meta.url),'utf8')).replace(/^import .*;\r?$/gm,'');
  await window.eval('(async()=>{'+source+'\n})()');
  return {window,document:window.document,writes,messages,close:()=>closeHandler({preventDefault(){}}),fail:()=>failed=true,retry:()=>failed=false,get destroyed(){return destroyed}};
}

test('native startup reads DOC.md data; duplicate note IDs across projects stay isolated',async()=>{
  const h=await harness();
  assert.equal(h.document.querySelector('#note-title').textContent,'Note from p1');
  h.document.querySelector('[data-project="p2"]').click();
  assert.equal(h.document.querySelector('#note-title').textContent,'Note from p2');
  const body=h.document.querySelector('#note-body');body.innerHTML='<p>Updated backend plan</p>';body.dispatchEvent(new h.window.Event('input',{bubbles:true}));
  await h.close();
  assert.equal(h.destroyed,true);assert.equal(h.writes.length,1);
  assert.equal(h.writes[0].id,'p2');assert.equal(h.writes[0].expectedRevision,'original-p2');
  assert.equal(h.writes[0].document.notes[0].id,'imported-document');
  assert.equal(h.writes[0].document.notes[0].body,'Updated backend plan');
  assert.equal(h.window.localStorage.getItem('project-notebook-v1'),null);
});

test('failed native save keeps the app open and retry writes the retained edits',async()=>{
  const h=await harness();h.fail();
  const checkbox=h.document.querySelector('#note-body input');checkbox.checked=true;checkbox.dispatchEvent(new h.window.Event('change',{bubbles:true}));
  await h.close();assert.equal(h.destroyed,false);assert.equal(h.writes.length,0);
  assert.equal(h.document.querySelector('#save-error').hidden,false);assert.equal(h.messages.length,1);
  h.retry();h.document.querySelector('#retry-save').click();
  await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(h.writes.length,1);assert.match(h.writes[0].document.notes[0].body,/- \[x\] A task/);
  await h.close();assert.equal(h.destroyed,true);
});
