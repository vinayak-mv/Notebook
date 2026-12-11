import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {SaveQueue} from '../save-queue.js';
import {EditorSelection,handleEditorTab} from '../editor-interactions.js';

async function harness({empty=false,savedTheme=null}={}){
  const html=(await fs.readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script[^>]*>[\s\S]*?<\/script>/g,'');
  const dom=new JSDOM(html,{url:'https://tauri.localhost',runScripts:'outside-only'});
  const {window}=dom;
  const style=window.document.createElement('style');style.textContent=await fs.readFile(new URL('../styles.css',import.meta.url),'utf8');window.document.head.append(style);
  const themes=window.document.createElement('style');themes.textContent=await fs.readFile(new URL('../themes.css',import.meta.url),'utf8');window.document.head.append(themes);
  window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  window.HTMLDialogElement.prototype.close=function(){this.open=false};
  Object.defineProperty(window.HTMLElement.prototype,'innerText',{get(){return this.textContent},set(value){this.textContent=value}});
  globalThis.window=window;globalThis.document=window.document;
  const {toHtml,toMarkdown,enableTasks}=await import('../markdown.js');
  let closeHandler,failed=false,destroyed=false;
  const writes=[],messages=[],windowCalls=[],themeWrites=[],forgotten=[];
  const project=id=>({id,path:`C:/projects/${id}/DOC.md`,revision:'original-'+id,document:{name:id,sections:empty?[]:['Overview','Frontend'],categories:[],notes:empty?[]:[{id:'imported-document',section:'Overview',type:'Common',title:'Note from '+id,star:false,updatedAt:'',body:'- [ ] A task\n\nContent from '+id}]}});
  const invoke=async(command,args)=>{
    if(command==='load_settings')return {theme:savedTheme};
    if(command==='save_theme'){themeWrites.push(args.theme);return}
    if(command==='forget_project'){forgotten.push(args.id);return}
    if(command==='load_workspace')return {projects:[project('p1'),project('p2')],errors:[]};
    if(command==='save_project'){
      if(failed)throw new Error('DOC.md changed externally');
      writes.push(structuredClone(args));return 'saved-'+writes.length;
    }
    throw new Error('Unexpected command: '+command);
  };
  Object.assign(window,{toHtml,toMarkdown,enableTasks,SaveQueue,EditorSelection,handleEditorTab,invoke,isTauri:()=>true,open:async()=>null,save:async()=>null,message:async text=>messages.push(text),ask:async()=>false,getCurrentWindow:()=>({onCloseRequested:async handler=>{closeHandler=handler},destroy:async()=>{destroyed=true},isMaximized:async()=>false,onResized:async()=>()=>{},minimize:async()=>windowCalls.push('minimize'),toggleMaximize:async()=>windowCalls.push('maximize'),close:async()=>closeHandler({preventDefault(){}})}),structuredClone});
  const source=(await fs.readFile(new URL('../app.js',import.meta.url),'utf8')).replace(/^import .*;\r?$/gm,'');
  await window.eval('(async()=>{'+source+'\n})()');
  return {window,document:window.document,writes,messages,windowCalls,themeWrites,forgotten,close:()=>closeHandler({preventDefault(){}}),fail:()=>failed=true,retry:()=>failed=false,get destroyed(){return destroyed}};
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

test('theme icon restores the saved preference and persists changes without writing project notes',async()=>{
  const h=await harness({savedTheme:'dark'}),$=selector=>h.document.querySelector(selector);
  assert.equal(h.document.documentElement.dataset.theme,'dark');
  assert.equal($('#theme-toggle').getAttribute('aria-label'),'Switch to light mode');
  assert.equal(h.document.documentElement.style.colorScheme,'dark');
  assert.equal(h.document.documentElement.style.getPropertyValue('--paper'),'');
  assert.equal(h.window.getComputedStyle(h.document.documentElement).getPropertyValue('--paper'),'#0c0c0c');
  $('#theme-toggle').click();assert.equal(h.document.documentElement.dataset.theme,'light');
  assert.equal($('#theme-toggle').getAttribute('aria-label'),'Switch to dark mode');
  $('#theme-toggle').click();await h.close();
  assert.deepEqual(h.themeWrites,['light','dark']);assert.equal(h.writes.length,0);
  assert.equal(h.window.localStorage.getItem('project-notebook-theme'),'dark');
  assert.equal($('meta[name="theme-color"]').content,'#090909');
});

test('reselecting an edited note keeps code blocks and removed bold formatting',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector);
  const editor=$('#note-body');
  editor.innerHTML='<p><strong style="font-weight: normal">Plain after unbolding</strong></p><pre>node build.js\npython build.py</pre>';
  editor.dispatchEvent(new h.window.Event('input',{bubbles:true}));
  $('[data-note]').click();
  assert.ok($('#note-body pre code'));
  assert.match($('#note-body').textContent,/Plain after unbolding/);
  assert.equal($('#note-body strong'),null);
  await h.close();
  assert.match(h.writes[0].document.notes[0].body,/```\nnode build\.js\npython build\.py\n```/);
  assert.doesNotMatch(h.writes[0].document.notes[0].body,/\*\*Plain/);
});

test('toolbar formatting restores the highlighted substring and selective code is inline',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector),editor=$('#note-body');
  editor.innerHTML='<p>Before imaging_upload_files after</p>';editor.focus();
  const range=h.document.createRange(),text=editor.querySelector('p').firstChild;
  const start=text.data.indexOf('imaging_upload_files'),end=start+'imaging_upload_files'.length;
  range.setStart(text,start);range.setEnd(text,end);h.window.getSelection().removeAllRanges();h.window.getSelection().addRange(range);
  h.document.dispatchEvent(new h.window.Event('selectionchange'));
  $('#insert-code').focus();h.window.getSelection().removeAllRanges();
  h.document.execCommand=(command,_,value)=>{
    assert.equal(command,'insertHTML');assert.equal(h.window.getSelection().toString(),'imaging_upload_files');
    const selectedRange=h.window.getSelection().getRangeAt(0);
    selectedRange.deleteContents();selectedRange.insertNode(selectedRange.createContextualFragment(value));return true;
  };
  $('#insert-code').click();
  assert.equal(editor.querySelector('code').textContent,'imaging_upload_files');
  assert.equal(editor.querySelector('pre'),null);assert.equal(editor.textContent,'Before imaging_upload_files after');
  $('[data-note]').click();assert.equal($('#note-body code').textContent,'imaging_upload_files');
  await h.close();assert.match(h.writes[0].document.notes[0].body,/Before `imaging_upload_files` after/);
});

test('new checklist items start blank with the caret in editable task text',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector),editor=$('#note-body');
  editor.innerHTML='<p><br></p>';editor.focus();
  const range=h.document.createRange();range.selectNodeContents(editor);range.collapse(false);
  h.window.getSelection().removeAllRanges();h.window.getSelection().addRange(range);h.document.dispatchEvent(new h.window.Event('selectionchange'));
  h.document.execCommand=(command,_,html)=>{
    assert.equal(command,'insertHTML');const current=h.window.getSelection().getRangeAt(0);
    current.deleteContents();current.insertNode(current.createContextualFragment(html));return true;
  };
  $('#insert-check').click();
  const task=editor.querySelector('.task-text'),checkbox=editor.querySelector('input');
  assert.equal(task.textContent,'');assert.equal(checkbox.checked,false);
  assert.equal(task.contains(h.window.getSelection().anchorNode),true);
  task.click();assert.equal(checkbox.checked,false);
  task.textContent='Write the release notes';task.dispatchEvent(new h.window.Event('input',{bubbles:true}));
  $('[data-note]').click();assert.equal($('#note-body .task-text').textContent.trim(),'Write the release notes');
  await h.close();assert.match(h.writes[0].document.notes[0].body,/- \[ \] Write the release notes/);
  assert.doesNotMatch(h.writes[0].document.notes[0].body,/New task/);
});

test('removing a project requires confirmation and only forgets its workspace entry',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector);
  $('#project-settings').click();$('#remove-project').click();
  assert.equal($('#warning-dialog').open,true);
  assert.match($('#warning-description').textContent,/DOC.md.*stay on disk/);
  assert.equal(h.forgotten.length,0);$('#cancel-warning').click();
  await new Promise(resolve=>setTimeout(resolve,0));
  assert.equal(h.document.querySelectorAll('[data-project]').length,2);
  $('#remove-project').click();$('#confirm-warning').click();
  await new Promise(resolve=>setTimeout(resolve,10));
  assert.deepEqual(h.forgotten,['p1']);assert.equal(h.document.querySelectorAll('[data-project]').length,1);
  assert.equal($('[data-project="p1"]'),null);assert.equal($('#section-title').textContent,'p2');
  assert.equal($('#project-settings-dialog').open,false);assert.equal(h.writes.length,0);
  await h.close();
});

test('category removal preserves notes and only updates the chosen project after confirmation',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector);
  $('#project-settings').click();$('#settings-project').value='p2';$('#settings-project').dispatchEvent(new h.window.Event('change'));
  $('[data-remove-category]').click();assert.equal($('#warning-dialog').open,true);
  assert.match($('#warning-description').textContent,/1 note will become uncategorized/);
  $('#cancel-warning').click();await new Promise(resolve=>setTimeout(resolve,0));assert.equal(h.writes.length,0);
  $('[data-remove-category]').click();$('#confirm-warning').click();await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(h.writes.length,1);assert.equal(h.writes[0].id,'p2');
  assert.deepEqual(h.writes[0].document.categories,[]);assert.equal(h.writes[0].document.notes.length,1);
  assert.equal(h.writes[0].document.notes[0].type,'');assert.match(h.writes[0].document.notes[0].body,/Content from p2/);
  $('#settings-project').value='p1';$('#settings-project').dispatchEvent(new h.window.Event('change'));
  assert.equal($('[data-remove-category]').dataset.removeCategory,'Common');assert.equal(h.forgotten.length,0);
  await h.close();
});

test('section removal requires confirmation and moves notes to the project level without changing categories',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector);
  $('[data-section="Overview"]').click();$('#project-settings').click();
  $('[data-remove-section="Overview"]').click();
  assert.match($('#warning-description').textContent,/1 note will move to the project level/);
  $('#cancel-warning').click();await new Promise(resolve=>setTimeout(resolve,0));
  assert.equal(h.writes.length,0);assert.ok($('[data-section="Overview"]'));
  $('[data-remove-section="Overview"]').click();$('#confirm-warning').click();
  await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(h.writes.length,1);const saved=h.writes[0];
  assert.equal(saved.id,'p1');assert.deepEqual(saved.document.sections,['Frontend']);
  assert.equal(saved.document.notes.length,1);assert.equal(saved.document.notes[0].section,'');
  assert.equal(saved.document.notes[0].type,'Common');assert.match(saved.document.notes[0].body,/Content from p1/);
  assert.equal($('#section-title').textContent,'p1');
  $('#settings-project').value='p2';$('#settings-project').dispatchEvent(new h.window.Event('change'));
  assert.ok($('[data-remove-section="Overview"]'));assert.equal(h.forgotten.length,0);
  await h.close();
});

test('project dropdown toggles and note menu starts closed',async()=>{
  const h=await harness();const row=()=>h.document.querySelector('[data-project="p1"]');
  assert.equal(row().getAttribute('aria-expanded'),'true');
  row().click();assert.equal(row().getAttribute('aria-expanded'),'false');
  assert.equal(h.document.querySelector('#tree-p1').hidden,true);
  row().click();assert.equal(row().getAttribute('aria-expanded'),'true');
  assert.equal(h.document.querySelector('#tree-p1').hidden,false);
  assert.equal(h.document.querySelector('#note-menu').hidden,true);
  assert.equal(h.window.getComputedStyle(h.document.querySelector('#note-menu')).display,'none');
  h.document.querySelector('#more-note').click();assert.equal(h.document.querySelector('#note-menu').hidden,false);
  h.document.querySelector('#more-note').click();assert.equal(h.document.querySelector('#note-menu').hidden,true);
  await h.close();
});

test('new projects have no defaults and user sections and categories save to DOC.md',async()=>{
  const h=await harness({empty:true});const $=selector=>h.document.querySelector(selector);
  assert.equal(h.document.querySelectorAll('[data-section]').length,0);
  assert.equal(h.document.querySelectorAll('[data-category]').length,0);
  $('[data-add-section="p1"]').click();$('#create-name').value='Infrastructure';
  $('#create-form').dispatchEvent(new h.window.Event('submit',{cancelable:true}));
  $('#add-category').click();
  $('#create-name').value='Research & design';$('#create-form').dispatchEvent(new h.window.Event('submit',{cancelable:true}));
  const categoryFilter=$('[data-category]');
  assert.equal(categoryFilter.dataset.category,'Research & design');categoryFilter.click();
  $('#new-note').click();
  assert.equal($('#note-type'),null);
  assert.equal(h.document.querySelectorAll('[data-note]').length,1);
  await h.close();const doc=h.writes.at(-1).document;
  assert.deepEqual(doc.sections,['Infrastructure']);assert.deepEqual(doc.categories,['Research & design']);
  assert.equal(doc.notes[0].section,'Infrastructure');assert.equal(doc.notes[0].type,'Research & design');
});

test('sidebar owns project and collapse controls; collapsed rail remains usable',async()=>{
  const h=await harness(),$=selector=>h.document.querySelector(selector);
  assert.equal($('#open-project'),null);
  assert.ok($('#add-project').closest('.sidebar'));
  assert.equal($('#toggle-sidebar'),null);
  assert.equal($('#settings'),null);
  $('#workspace').click();assert.equal($('.app').classList.contains('sidebar-hidden'),true);
  assert.equal($('#workspace').getAttribute('aria-label'),'Expand sidebar');
  assert.equal(h.window.getComputedStyle($('.sidebar')).visibility,'visible');
  assert.equal(h.window.getComputedStyle($('#search-trigger')).display,'flex');
  assert.equal(h.window.getComputedStyle($('.quick-nav')).display,'grid');
  assert.equal(h.window.getComputedStyle($('#projects')).display,'block');
  $('[data-project="p2"]').click();assert.equal($('#section-title').textContent,'p2');
  assert.equal($('.app').classList.contains('sidebar-hidden'),true);
  $('#workspace').click();assert.equal($('.app').classList.contains('sidebar-hidden'),false);
  assert.equal($('#workspace').getAttribute('aria-expanded'),'true');
  const filters=h.window.getComputedStyle($('.filters'));
  assert.equal(filters.overflow,'visible');assert.equal(filters.flexWrap,'wrap');
  await h.close();
});

test('custom titlebar controls use native window APIs and close flushes edits',async()=>{
  const h=await harness({empty:true});const $=selector=>h.document.querySelector(selector);
  assert.equal(h.document.body.classList.contains('desktop'),true);
  assert.equal($('#workspace').tagName,'BUTTON');
  $('#window-minimize').click();$('#window-maximize').click();
  assert.deepEqual(h.windowCalls,['minimize','maximize']);
  $('#new-note').click();$('#window-close').click();
  await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(h.destroyed,true);assert.equal(h.writes[0].document.notes[0].section,'');
  assert.equal(h.writes[0].document.notes[0].type,'');
  assert.deepEqual(h.writes[0].document.sections,[]);assert.deepEqual(h.writes[0].document.categories,[]);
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
