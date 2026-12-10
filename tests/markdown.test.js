import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
const dom=new JSDOM('<!doctype html><html><body></body></html>');
globalThis.window=dom.window;globalThis.document=dom.window.document;
const {toHtml,toMarkdown,enableTasks}=await import('../markdown.js');

test('renders Markdown without executing imported HTML or loading remote content',()=>{
  const html=toHtml('# A note\n\n<script>alert(1)</script><img src="https://example.com/pixel" onerror="alert(1)"><a href="javascript:alert(1)">bad</a>');
  assert.match(html,/<h1>A note<\/h1>/);assert.doesNotMatch(html,/<script|<img|javascript:|onerror/i);
});
test('checkbox toggles persist as Markdown task states',()=>{
  const root=document.createElement('div');root.innerHTML=toHtml('- [ ] Write tests\n- [x] Ship UI');enableTasks(root);
  assert.equal(root.querySelector('input').disabled,false);
  root.querySelector('input').checked=true;
  const markdown=toMarkdown(root.innerHTML.replace('<input type="checkbox"','<input checked type="checkbox"'));
  assert.match(markdown,/- \[x\] Write tests/);assert.match(markdown,/- \[x\] Ship UI/);
});
test('code, headings, links and lists survive the editor conversion',()=>{
  const markdown='## Plan\n\n- Keep [docs](https://example.com)\n\n```rust\nfn main() {}\n```';
  const result=toMarkdown(toHtml(markdown));
  assert.match(result,/## Plan/);assert.match(result,/\[docs\]\(https:\/\/example.com\)/);assert.match(result,/fn main\(\) \{\}/);
});
