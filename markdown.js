import { marked } from 'marked';
import createDOMPurify from 'dompurify';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const purifier = createDOMPurify(window);
const converter = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
converter.use(gfm);
converter.addRule('taskRow', {
  filter: node => ['LABEL','DIV'].includes(node.nodeName) && node.classList.contains('check-row'),
  replacement: (content, node) => `\n- [${node.querySelector('input')?.checked ? 'x' : ' '}] ${content.trim() || '<!-- -->'}\n`,
});
converter.addRule('taskItem', {
  filter: node => node.nodeName === 'LI' && !!node.querySelector('input[type="checkbox"]'),
  replacement: (content, node) => `\n- [${node.querySelector('input').checked ? 'x' : ' '}] ${content.trim() || '<!-- -->'}\n`,
});
converter.addRule('checkbox', { filter: 'input', replacement: () => '' });

// Browsers produce <pre> directly for formatBlock, rather than <pre><code>.
// Turndown's built-in fenced rule only recognizes the latter shape.
function codeText(node) {
  let text='';
  for(const child of node.childNodes){
    if(child.nodeName==='BR'){text+='\n';continue}
    const block=['DIV','P'].includes(child.nodeName);
    if(block&&text&&!text.endsWith('\n'))text+='\n';
    text+=child.nodeType===3?child.data:codeText(child);
    if(block&&child.nextSibling&&!text.endsWith('\n'))text+='\n';
  }
  return text;
}
converter.addRule('editorCodeBlock', {
  filter: 'pre',
  replacement: (_,node) => {
    const text=codeText(node).replace(/\n$/,'');
    const longest=Math.max(0,...(text.match(/`+/g)||[]).map(run=>run.length));
    const fence='`'.repeat(Math.max(3,longest+1));
    return `\n\n${fence}\n${text}\n${fence}\n\n`;
  },
});

// Normalize the effective bold/italic state before discarding browser styles.
// In particular, an unbolded span inside <strong> must split that bold run.
function normalizeFormatting(html,tabToken) {
  const root=window.document.createElement('div');root.innerHTML=html;
  const doc=root.ownerDocument;
  function wrap(node,state){
    if(state.italic){const em=doc.createElement('em');em.append(node);node=em}
    if(state.bold){const strong=doc.createElement('strong');strong.append(node);node=strong}
    return node;
  }
  function visit(node,inherited={bold:false,italic:false}){
    if(node.nodeType===3){const text=doc.createTextNode(node.data.replace(/\t/g,tabToken));return node.data.trim()?wrap(text,inherited):text}
    if(node.nodeType!==1)return node.cloneNode(true);
    if(node.nodeName==='PRE')return node.cloneNode(true);
    const state={...inherited};
    if(['B','STRONG'].includes(node.nodeName))state.bold=true;
    if(['I','EM'].includes(node.nodeName))state.italic=true;
    const weight=node.style.fontWeight;
    if(weight==='normal'||(/^\d+$/.test(weight)&&Number(weight)<600))state.bold=false;
    else if(weight==='bold'||weight==='bolder'||(/^\d+$/.test(weight)&&Number(weight)>=600))state.bold=true;
    if(node.style.fontStyle==='normal')state.italic=false;
    else if(['italic','oblique'].includes(node.style.fontStyle))state.italic=true;
    if(node.nodeName==='CODE')return wrap(node.cloneNode(true),state);
    const result=['B','STRONG','I','EM'].includes(node.nodeName)?doc.createDocumentFragment():node.cloneNode();
    for(const child of node.childNodes)result.append(visit(child,state));
    return result;
  }
  return visit(root);
}
export function toMarkdown(html) {
  let tabToken='PROJECTNOTEBOOKTAB';while(html.includes(tabToken))tabToken+='X';
  return converter.turndown(normalizeFormatting(html,tabToken)).replaceAll(tabToken,'&#9;');
}
export function toHtml(markdown) {
  return purifier.sanitize(marked.parse(markdown, { breaks: false, gfm: true }), {
    ALLOWED_TAGS: ['p','br','h1','h2','h3','h4','h5','h6','strong','b','em','i','s','del','ul','ol','li','blockquote','pre','code','hr','a','table','thead','tbody','tr','th','td','input'],
    ALLOWED_ATTR: ['href','title','type','checked','disabled','start','align'],
    ALLOW_DATA_ATTR: false,
  });
}

export function enableTasks(element) {
  // Older drafts used labels, which toggle the checkbox when its text is clicked.
  element.querySelectorAll('label.check-row').forEach(label=>{
    const row=label.ownerDocument.createElement('div');row.className='check-row';
    while(label.firstChild)row.append(label.firstChild);label.replaceWith(row);
  });
  element.querySelectorAll('.check-row > span').forEach(text=>{
    text.classList.add('task-text');text.setAttribute('contenteditable','true');
    text.setAttribute('role','textbox');text.setAttribute('aria-label','Task text');
    if(!text.childNodes.length)text.append(text.ownerDocument.createElement('br'));
  });
  element.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.disabled=false;input.setAttribute('contenteditable','false');input.setAttribute('aria-label','Complete task');
    const li=input.closest('li');
    if(li&&input.parentElement===li&&!li.querySelector(':scope > .task-text')){
      const text=li.ownerDocument.createElement('span');text.className='task-text';text.contentEditable='true';text.setAttribute('role','textbox');text.setAttribute('aria-label','Task text');
      while(input.nextSibling&&!['UL','OL'].includes(input.nextSibling.nodeName))text.append(input.nextSibling);
      if(!text.textContent.trim()&&!text.querySelector('br'))text.append(li.ownerDocument.createElement('br'));
      input.after(text);
    }
  });
}
