import { marked } from 'marked';
import createDOMPurify from 'dompurify';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const purifier = createDOMPurify(window);
const converter = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
converter.use(gfm);
converter.addRule('taskRow', {
  filter: node => node.nodeName === 'LABEL' && node.classList.contains('check-row'),
  replacement: (_, node) => `\n- [${node.querySelector('input')?.checked ? 'x' : ' '}] ${node.querySelector('span')?.textContent || ''}\n`,
});
converter.addRule('taskItem', {
  filter: node => node.nodeName === 'LI' && !!node.querySelector('input[type="checkbox"]'),
  replacement: (_, node) => `\n- [${node.querySelector('input').checked ? 'x' : ' '}] ${node.textContent.trim()}\n`,
});
converter.addRule('checkbox', { filter: 'input', replacement: () => '' });

export function toMarkdown(html) { return converter.turndown(html); }
export function toHtml(markdown) {
  return purifier.sanitize(marked.parse(markdown, { breaks: false, gfm: true }), {
    ALLOWED_TAGS: ['p','br','h1','h2','h3','h4','h5','h6','strong','b','em','i','s','del','ul','ol','li','blockquote','pre','code','hr','a','table','thead','tbody','tr','th','td','input'],
    ALLOWED_ATTR: ['href','title','type','checked','disabled','start','align'],
    ALLOW_DATA_ATTR: false,
  });
}

export function enableTasks(element) {
  element.querySelectorAll('input[type="checkbox"]').forEach(input => { input.disabled = false; input.setAttribute('contenteditable', 'false'); });
}
