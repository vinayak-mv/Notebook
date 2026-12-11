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

test('browser-created code blocks remain code after saving and reopening',()=>{
  const markdown=toMarkdown('<pre>node build.js\npython scripts/build.py</pre>');
  assert.match(markdown,/```\nnode build\.js\npython scripts\/build\.py\n```/);
  assert.match(toHtml(markdown),/<pre><code>node build\.js/);
});

test('unbolding through browser inline styles stays unbolded on reopening',()=>{
  const reopened=toHtml(toMarkdown('<p><b style="font-weight: normal;">No longer bold</b></p>'));
  assert.doesNotMatch(reopened,/<(?:b|strong)[\s>]/);
  assert.match(reopened,/No longer bold/);
});

test('unbolding part of a bold run preserves formatting on the other text',()=>{
  const reopened=toHtml(toMarkdown('<p><strong>Bold first <span style="font-weight: normal;">plain middle</span> bold last</strong></p>'));
  const root=document.createElement('div');root.innerHTML=reopened;
  assert.ok(root.querySelector('strong'));assert.match(root.textContent,/Bold first plain middle bold last/);
  assert.equal([...root.querySelectorAll('strong')].some(node=>node.textContent.includes('plain middle')),false);
});

test('tabs in paragraphs survive Markdown saving without becoming code blocks',()=>{
  const html=toHtml(toMarkdown('<p>\tIndented paragraph\twith another tab</p>'));
  const root=document.createElement('div');root.innerHTML=html;
  assert.equal(root.querySelector('pre'),null);
  assert.equal(root.querySelector('p').textContent,'\tIndented paragraph\twith another tab');
});

test('blank tasks remain blank editable checkboxes after saving and reopening',()=>{
  const html=toHtml(toMarkdown('<div class="check-row"><input type="checkbox"><span><br></span></div>'));
  const root=document.createElement('div');root.innerHTML=html;enableTasks(root);
  assert.ok(root.querySelector('input[type="checkbox"]'));
  assert.ok(root.querySelector('.task-text'));
  assert.equal(root.querySelector('.task-text').textContent.trim(),'');
  assert.doesNotMatch(root.textContent,/New task/);
});

test('task text keeps selective inline formatting on reopening',()=>{
  const html=toHtml(toMarkdown('<div class="check-row"><input type="checkbox"><span>Plan the <strong>next</strong> step</span></div>'));
  const root=document.createElement('div');root.innerHTML=html;enableTasks(root);
  assert.equal(root.querySelector('.task-text strong').textContent,'next');
});

test('multiple checked and unchecked tasks retain text across repeated saves',()=>{
  let html='<div class="check-row"><input type="checkbox"><span contenteditable="true">Rename Molecular viewer to Nuclear Viewer</span></div><div class="check-row"><input type="checkbox" checked><span contenteditable="true">Review the naming</span></div>';
  for(let round=0;round<5;round++){
    const markdown=toMarkdown(html),root=document.createElement('div');root.innerHTML=toHtml(markdown);enableTasks(root);
    assert.equal(root.querySelectorAll('input[type="checkbox"]').length,2,`cycle ${round}: ${markdown}`);
    assert.equal(root.querySelectorAll('input:checked').length,1);
    assert.match(root.textContent,/Rename Molecular viewer to Nuclear Viewer/);
    assert.match(root.textContent,/Review the naming/);
    html=root.innerHTML;
  }
});
