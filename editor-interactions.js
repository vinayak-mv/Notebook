export class EditorSelection {
  constructor(editor){this.editor=editor;this.range=null}
  valid(range){return range&&this.editor.contains(range.startContainer)&&this.editor.contains(range.endContainer)}
  capture(){
    const doc=this.editor.ownerDocument,active=doc.activeElement;
    if(active&&active!==doc.body&&!this.editor.contains(active))return;
    const selection=doc.defaultView.getSelection();
    if(selection.rangeCount&&this.valid(selection.getRangeAt(0)))this.range=selection.getRangeAt(0).cloneRange();
  }
  restore(){
    this.capture();
    const doc=this.editor.ownerDocument,selection=doc.defaultView.getSelection();
    this.editor.focus({preventScroll:true});
    const range=this.valid(this.range)?this.range.cloneRange():doc.createRange();
    if(!this.valid(this.range)){range.selectNodeContents(this.editor);range.collapse(false)}
    selection.removeAllRanges();selection.addRange(range);return range;
  }
  reset(){this.range=null}
}

export function indentText(text,start,end,outdent=false){
  if(!outdent&&start===end)return {text:text.slice(0,start)+'\t'+text.slice(end),start:start+1,end:start+1};
  const first=text.slice(0,start).lastIndexOf('\n')+1;
  const last=end>start&&text[end-1]==='\n'?end-1:end;
  const changes=[];
  for(let offset=first;offset<=last;){
    const prefix=text.slice(offset).match(/^(?:\t| {1,4})/)?.[0]||'';
    if(!outdent||prefix)changes.push({offset,remove:outdent?prefix.length:0,insert:outdent?'':'\t'});
    const next=text.indexOf('\n',offset);if(next<0)break;offset=next+1;
  }
  function map(position){
    let shift=0;
    for(const change of changes){
      if(position>=change.offset+change.remove)shift+=change.insert.length-change.remove;
      else if(position>=change.offset)return change.offset+shift+change.insert.length;
    }
    return position+shift;
  }
  let result=text;
  for(const change of changes.slice().reverse())result=result.slice(0,change.offset)+change.insert+result.slice(change.offset+change.remove);
  return {text:result,start:map(start),end:map(end)};
}

function elementFor(node){return node.nodeType===1?node:node.parentElement}
function readText(node){
  let text='';
  for(const child of node.childNodes){
    if(child.nodeName==='BR'){text+='\n';continue}
    const block=['DIV','P'].includes(child.nodeName);
    if(block&&text&&!text.endsWith('\n'))text+='\n';
    text+=child.nodeType===3?child.data:readText(child);
    if(block&&child.nextSibling&&!text.endsWith('\n'))text+='\n';
  }
  return text;
}
function offsetBefore(root,node,offset){
  const range=root.ownerDocument.createRange();range.selectNodeContents(root);range.setEnd(node,offset);return readText(range.cloneContents()).length;
}
function textRange(root,start,end){
  const doc=root.ownerDocument,walker=doc.createTreeWalker(root,4),range=doc.createRange();
  let offset=0,node,last;
  const point=position=>{
    while((node=walker.nextNode())){last=node;if(position<=offset+node.length)return [node,position-offset];offset+=node.length}
    return last?[last,last.length]:[root,0];
  };
  const a=point(start);
  // Resolve endpoints separately so an end in the same text node is preserved.
  const endWalker=doc.createTreeWalker(root,4);let total=0,b=[root,root.childNodes.length],current;
  while((current=endWalker.nextNode())){if(end<=total+current.length){b=[current,end-total];break}total+=current.length}
  range.setStart(...a);range.setEnd(...b);return range;
}
function select(doc,range){const selection=doc.defaultView.getSelection();selection.removeAllRanges();selection.addRange(range)}

export function handleEditorTab(event,editor,bookmark){
  if(event.key!=='Tab'||event.ctrlKey||event.metaKey||event.altKey)return false;
  if(event.target?.closest?.('input'))return false;
  event.preventDefault();
  const doc=editor.ownerDocument,range=bookmark.restore(),startElement=elementFor(range.startContainer);
  const pre=startElement.closest('pre');
  if(pre&&editor.contains(pre)&&pre.contains(range.endContainer)){
    const text=readText(pre),start=offsetBefore(pre,range.startContainer,range.startOffset),end=offsetBefore(pre,range.endContainer,range.endOffset);
    const result=indentText(text,start,end,event.shiftKey);
    if(result.text!==text){
      const replacement=doc.createRange();replacement.selectNodeContents(pre);select(doc,replacement);
      doc.execCommand('insertText',false,result.text);select(doc,textRange(pre,result.start,result.end));
    }
  }else if(startElement.closest('li')){
    doc.execCommand(event.shiftKey?'outdent':'indent',false,null);
  }else if(!event.shiftKey){
    doc.execCommand('insertText',false,'\t');
  }else{
    const block=startElement.closest('p,div,h1,h2,h3,h4,h5,h6')||editor;
    const text=readText(block),start=offsetBefore(block,range.startContainer,range.startOffset),lineStart=text.slice(0,start).lastIndexOf('\n')+1;
    const prefix=text.slice(lineStart).match(/^(?:\t| {1,4})/)?.[0];
    if(prefix){const original=range.cloneRange();select(doc,textRange(block,lineStart,lineStart+prefix.length));doc.execCommand('delete',false,null);select(doc,original)}
  }
  bookmark.capture();return true;
}
