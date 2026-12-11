import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {EditorSelection,indentText,handleEditorTab} from '../editor-interactions.js';

test('selection bookmark restores only the selected substring after toolbar focus',()=>{
  const {window}=new JSDOM('<div id="editor" contenteditable="true"><p>Before selected after</p></div><button>Bold</button>',{pretendToBeVisual:true});
  const editor=window.document.querySelector('#editor'),bookmark=new EditorSelection(editor),range=window.document.createRange();
  range.setStart(editor.querySelector('p').firstChild,7);range.setEnd(editor.querySelector('p').firstChild,15);
  window.getSelection().addRange(range);bookmark.capture();
  window.document.querySelector('button').focus();window.getSelection().removeAllRanges();
  bookmark.restore();assert.equal(window.getSelection().toString(),'selected');
  editor.innerHTML='<p>Different note</p>';bookmark.restore();
  assert.equal(window.getSelection().toString(),'');
  assert.ok(editor.contains(window.getSelection().anchorNode));
});
test('Tab inserts at the caret; multiline indentation and outdent preserve code',()=>{
  assert.deepEqual(indentText('abcd',2,2),{text:'ab\tcd',start:3,end:3});
  const original='first\n  second\nthird',indented=indentText(original,0,15);
  assert.equal(indented.text,'\tfirst\n\t  second\nthird');
  const restored=indentText(indented.text,indented.start,indented.end,true);
  assert.equal(restored.text,original);assert.equal(restored.start,0);assert.equal(restored.end,15);
  assert.equal(indentText('    first\n\tsecond',0,17,true).text,'first\nsecond');
});
test('Tab and Shift+Tab indent lists while Ctrl+Tab remains available for navigation',()=>{
  const {window}=new JSDOM('<div contenteditable="true"><ul><li>List item</li></ul></div>');
  const editor=window.document.querySelector('div'),bookmark=new EditorSelection(editor),range=window.document.createRange(),calls=[];
  range.selectNodeContents(editor.querySelector('li'));range.collapse(false);window.getSelection().addRange(range);bookmark.capture();
  window.document.execCommand=command=>{calls.push(command);return true};
  assert.equal(handleEditorTab({key:'Tab',preventDefault(){}},editor,bookmark),true);
  assert.equal(handleEditorTab({key:'Tab',shiftKey:true,preventDefault(){}},editor,bookmark),true);
  assert.deepEqual(calls,['indent','outdent']);
  assert.equal(handleEditorTab({key:'Tab',ctrlKey:true},editor,bookmark),false);
});

test('multiline Tab and Shift+Tab preserve the selected code and caret positions',()=>{
  const {window}=new JSDOM('<div contenteditable="true"><pre><code>first\nsecond\nthird</code></pre></div>');
  const doc=window.document,editor=doc.querySelector('div'),pre=doc.querySelector('pre'),bookmark=new EditorSelection(editor),range=doc.createRange();
  range.setStart(pre.querySelector('code').firstChild,2);range.setEnd(pre.querySelector('code').firstChild,10);
  window.getSelection().addRange(range);bookmark.capture();
  doc.execCommand=(command,_,text)=>{
    assert.equal(command,'insertText');const selection=window.getSelection(),current=selection.getRangeAt(0);
    current.deleteContents();const inserted=doc.createTextNode(text);current.insertNode(inserted);current.setStartAfter(inserted);current.collapse(true);selection.removeAllRanges();selection.addRange(current);return true;
  };
  handleEditorTab({key:'Tab',preventDefault(){}},editor,bookmark);
  assert.equal(pre.textContent,'\tfirst\n\tsecond\nthird');
  handleEditorTab({key:'Tab',shiftKey:true,preventDefault(){}},editor,bookmark);
  assert.equal(pre.textContent,'first\nsecond\nthird');assert.equal(window.getSelection().toString(),'rst\nseco');
});
