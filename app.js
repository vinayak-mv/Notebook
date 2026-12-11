const icons = { search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>', chevrons: '<path d="m9 9 3-3 3 3m-6 6 3 3 3-3"/>', layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>', star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>', plus: '<path d="M12 5v14M5 12h14"/>', folder: '<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11H3V7Z"/>', code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 20"/>', server: '<rect x="4" y="3" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="7" rx="2"/><path d="M7 6h.01M7 17h.01"/>', globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>', chevron: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m6 9 6 6 6-6"/>', file: '<path d="M14 3H5v18h14V8l-5-5Z"/><path d="M14 3v6h5M8 13h8M8 17h6"/>', "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', alert: '<path d="m12 3 10 18H2L12 3Zm0 6v5m0 3h.01"/>', branch: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10m12-10c0 5-12 3-12 8"/>', sort: '<path d="M4 7h16M7 12h10M10 17h4"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', leaf: '<path d="M20 4C9 2 3 7 5 14s13 7 15-10ZM5 20 16 9"/>', settings: '<path d="m9 3-1 3-3 1 1 3-2 2 2 2-1 3 3 1 1 3h6l1-3 3-1-1-3 2-2-2-2 1-3-3-1-1-3H9Z"/><circle cx="12" cy="12" r="3"/>', panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>', expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', "check-square": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/>', quote: '<path d="M4 12h5v7H3v-7c0-4 2-6 6-7m7 7h5v7h-6v-7c0-4 2-6 6-7"/>', minus: '<path d="M5 12h14"/>', bulb: '<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4Z"/>' };
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { open, save, message, ask } from "@tauri-apps/plugin-dialog";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { toMarkdown, toHtml, enableTasks } from "./markdown.js";
import { SaveQueue } from "./save-queue.js";
import { EditorSelection, handleEditorTab } from "./editor-interactions.js";
const desktop = isTauri();
icons.notebook='<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18m3-13h5m-5 4h5m-5 4h4M3 7h4M3 12h4M3 17h4"/>';
icons.settings='<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09A1.65 1.65 0 0 0 19.4 15Z"/>';
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.file}</svg>`;
const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function hydrate() {
  document.querySelectorAll("[data-icon]").forEach((el) => el.innerHTML = icon(el.dataset.icon));
}
hydrate();
const editorSelection=new EditorSelection($('#note-body'));
document.addEventListener('selectionchange',()=>editorSelection.capture());
$('.format-toolbar').addEventListener('mousedown',event=>{
  if(event.target.closest('button')){editorSelection.capture();event.preventDefault()}
});
const initialProjects = [];
const initialNotes = [];
let projects = desktop ? [] : initialProjects, notes = desktop ? [] : initialNotes;
if (!desktop) try {
  const saved = JSON.parse(localStorage.getItem("project-notebook-v1"));
  if (saved?.projects?.length && Array.isArray(saved.notes)) {
    projects = saved.projects;
    notes = saved.notes;
  }
} catch {
}
let project = undefined, section = "", filter = "all", view = "all", selected = notes.find((n) => n.project === project && n.section === section)?.id || notes[0]?.id, ascending = false, createMode = "project", toastTimer;
const collapsedProjects = new Set();
const revisions = new Map();
const snapshots = new Map();
let themeSave=Promise.resolve();
function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  document.documentElement.style.colorScheme=theme;
  const label=theme==='dark'?'Switch to light mode':'Switch to dark mode';
  $('#theme-toggle').setAttribute('aria-label',label);$('#theme-toggle').title=label;
  $('#theme-toggle').innerHTML=theme==='dark'?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/></svg>';
  $('meta[name="theme-color"]').content=theme==='dark'?'#090909':'#fbfaf7';
  try{localStorage.setItem('project-notebook-theme',theme)}catch{}
}
async function setupTheme(){
  let cached;try{cached=localStorage.getItem('project-notebook-theme')}catch{}
  let theme=['light','dark'].includes(cached)?cached:(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light');
  if(desktop){try{const settings=await invoke('load_settings');if(['light','dark'].includes(settings.theme))theme=settings.theme}catch{toast('Could not load appearance settings.')}}
  applyTheme(theme);
  $('#theme-toggle').onclick=()=>{
    const next=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(next);
    if(desktop)themeSave=themeSave.then(()=>invoke('save_theme',{theme:next})).catch(()=>toast('Appearance changed, but the preference could not be saved.'));
  };
}
const queue = new SaveQueue(async (id, document2) => {
  const revision = await invoke("save_project", { id, expectedRevision: revisions.get(id), document: document2 });
  revisions.set(id, revision);
}, (status, error) => {
  $("#save-status").textContent = { pending: "Unsaved changes", saving: "Saving DOC.md…", saved: "All changes saved", error: "Save failed — edits kept" }[status];
  if (error) showError(error);
});
function documentFor(p) {
  return { name: p.name, sections: [...p.sections], categories: [...p.categories], notes: notes.filter((n) => n.project === p.id).map((n) => ({ id: String(n.diskId ?? n.id), section: n.section, type: n.type, title: n.title, star: n.star, updatedAt: n.updatedAt || "", body: n.markdown ?? toMarkdown(n.body) })) };
}
function persist() {
  if (desktop) {
    for (const p of projects) {
      const doc = documentFor(p), signature = JSON.stringify(doc);
      if (snapshots.get(p.id) !== signature) {
        snapshots.set(p.id, signature);
        queue.enqueue(p.id, doc);
      }
    }
    return;
  }
  try {
    localStorage.setItem("project-notebook-v1", JSON.stringify({ projects, notes }));
    $("#save-status").innerHTML = '<span class="status-dot"></span>Browser preview saved';
  } catch {
    $("#save-status").textContent = "Storage unavailable — export your notes";
  }
}
function showError(error) {
  $("#save-error-message").textContent = String(error);
  $("#save-error").hidden = false;
  $("#save-status").textContent = "Needs attention";
}
function dismissError() {
  $("#save-error").hidden = true;
}
function toast(message2) {
  $("#toast").textContent = message2;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2400);
}
const kindIcon = () => 'file';
function inScope(n) {
  return view === 'all' || (view === 'starred' && n.star) || (view === 'project' && n.project === project) || (view === 'section' && n.project === project && n.section === section);
}
function visibleNotes() {
  let list=notes.filter(n=>inScope(n)&&(filter==='all'||n.type===filter.slice(9)));
  if(desktop)list.sort((a,b)=>(Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0));
  return ascending?list.reverse():list;
}
function renderProjects() {
  $('#projects').innerHTML=projects.map(p=>{
    const expanded=!collapsedProjects.has(p.id)&&p.id===project;
    return `<button class="project-button" data-project="${esc(p.id)}" title="${esc(p.name)}" aria-label="${esc(p.name)}" aria-expanded="${expanded}" aria-controls="tree-${esc(p.id)}"><span class="project-emoji">${icon('folder')}</span><span class="project-name">${esc(p.name)}</span><span class="chevron">${icon(expanded?'down':'chevron')}</span></button><div class="section-tree" id="tree-${esc(p.id)}" ${expanded?'':'hidden'}>${p.sections.map(s=>`<button class="${s===section&&view==='section'?'selected':''}" data-section="${esc(s)}">${icon('folder')}${esc(s)}<span>${notes.filter(n=>n.project===p.id&&n.section===s).length}</span></button>`).join('')}<button class="add-section" data-add-section="${esc(p.id)}">${icon('plus')}Add section</button></div>`;
  }).join('');
  $('#total-count').textContent=notes.length;
  $('#star-count').textContent=notes.filter(n=>n.star).length;
}
function renderFilters() {
  const scope=notes.filter(inScope);
  const categories=(view==='all'||view==='starred')?[...new Set(projects.flatMap(p=>p.categories))]:(projects.find(p=>p.id===project)?.categories||[]);
  $('.filters').innerHTML=`<button data-filter="all" class="${filter==='all'?'active':''}">All notes <span>${scope.length}</span></button>${categories.map(category=>`<button data-filter="category" data-category="${esc(category)}" class="${filter==='category:'+category?'active':''}">${icon('file')}${esc(category)}</button>`).join('')}<button id="add-category" class="add-category" ${projects.length?'':'disabled'}>${icon('plus')}New category</button>`;
}
function renderHeader() {
  const p=projects.find(p=>p.id===project)||projects[0];
  const title=view==='all'?'All notes':view==='starred'?'Starred notes':view==='project'?(p?.name||'Project notes'):section;
  $('#project-label').textContent=(view==='section'||view==='project')?(p?.name||'Your workspace'):'Your workspace';
  $('#section-title').textContent=title;
  $('#section-description').textContent=!projects.length?'Open a project folder to start your notes.':view==='all'?'Every thought, across every project.':view==='starred'?'The notes you want to keep close.':view==='project'?'Your project notes. Add sections and categories when you need them.':'Ideas, open questions, and next steps.';
  $('#breadcrumb-project').textContent=p?.name||'Workspace';
  $('#breadcrumb-section').textContent=view==='section'?section:view==='project'?'All project notes':title;
  $('#project-settings').hidden=!projects.length;
  renderFilters();
}
function renderList() {
  const list = visibleNotes();
  $("#list-heading").textContent = `${list.length} ${list.length === 1 ? "note" : "notes"}`;
  $("#note-list").innerHTML = list.length ? list.map((n) => `<button class="note-card ${n.id === selected ? "active" : ""}" data-note="${esc(n.id)}" aria-pressed="${n.id === selected}"><div class="card-top ${n.type === "Problem" ? "problem" : n.type === "To-do" ? "todo" : ""}">${icon(kindIcon(n.type))}${esc(n.type || "Uncategorized")}${n.star ? `<span class="card-star">${icon("star")}</span>` : ""}</div><h3>${esc(n.title || "Untitled note")}</h3><p>${esc(n.preview)}</p><div class="card-bottom"><span>${esc(n.time)}</span><span class="card-tag">${esc(n.type || "Uncategorized")}</span></div></button>`).join("") : '<div class="empty-state">No notes here yet.<br>Create a note to get started.</div>';
}
function renderEditor() {
  editorSelection.reset();
  const n = notes.find((n2) => n2.id === selected);
  $(".document").style.visibility = n ? "visible" : "hidden";
  $(".editor-top").style.visibility = n ? "visible" : "hidden";
  if (!n) {
    return;
  }
  $("#note-title").textContent = n.title;
  $("#note-body").innerHTML = desktop ? toHtml(n.markdown ?? toMarkdown(n.body)) : n.body;
  enableTasks($("#note-body"));
  $("#document-label").textContent = n.label;
  $("#note-date").textContent = n.time.includes(":") ? `Edited today at ${n.time}` : `Edited ${n.time.toLowerCase()}`;
  $("#star-note").classList.toggle("starred", n.star);
  $("#star-note").setAttribute("aria-label", n.star ? "Unstar note" : "Star note");
  $(".document").scrollTop = 0;
}
function render() {
  renderProjects();
  renderHeader();
  renderList();
  renderEditor();
}
function selectScope() {
  const list = visibleNotes();
  if (!list.some((n) => n.id === selected)) selected = list[0]?.id;
  render();
}
function saveEditor() {
  editorSelection.capture();
  const n = notes.find((n2) => n2.id === selected);
  if (!n) return;
  n.title = $("#note-title").innerText.replace(/\n/g, " ");
  n.body = $("#note-body").innerHTML;
  n.markdown = toMarkdown(n.body);
  n.updatedAt = (new Date()).toISOString();
  n.preview = $("#note-body").innerText.replace(/\s+/g, " ").slice(0, 150);
  n.time = (new Date()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  persist();
  renderList();
}
$("#note-title").addEventListener("input", saveEditor);
$('#note-title').addEventListener('focus',()=>editorSelection.reset());
$("#note-title").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("#note-body").focus();
  }
});
$("#note-body").addEventListener("input", saveEditor);
$('#note-body').addEventListener('keydown',event=>{
  if(handleEditorTab(event,$('#note-body'),editorSelection))saveEditor();
  else if(event.key==='Escape'){event.preventDefault();$('#normal-text').focus()}
});
$('#note-body').addEventListener('mouseup',()=>editorSelection.capture());
$('#note-body').addEventListener('keyup',()=>editorSelection.capture());
$("#note-body").addEventListener("change", (e) => {
  if (e.target.type === "checkbox") {
    e.target.toggleAttribute("checked", e.target.checked);
    saveEditor();
  }
});
$("#note-body").addEventListener("paste", (e) => {
  e.preventDefault();
  document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});
$("#note-title").addEventListener("paste", (e) => {
  e.preventDefault();
  document.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\n/g, " "));
});
$('#projects').addEventListener('click',e=>{
  const p=e.target.closest('[data-project]'),s=e.target.closest('[data-section]'),add=e.target.closest('[data-add-section]');
  if(p){
    const id=p.dataset.project;
    if(!$('.app').classList.contains('sidebar-hidden')&&project===id&&!collapsedProjects.has(id))collapsedProjects.add(id);else collapsedProjects.delete(id);
    project=id;section='';view='project';filter='all';selectScope();
  }else if(s){section=s.dataset.section;view='section';filter='all';selectScope()}
  else if(add){project=add.dataset.addSection;openCreate('section')}
});
$("#note-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-note]");
  if (b) {
    selected = notes.find((n) => String(n.id) === b.dataset.note)?.id;
    renderList();
    renderEditor();
  }
});
$('.filters').addEventListener('click',e=>{
  const button=e.target.closest('[data-filter]');
  if(button){filter=button.dataset.filter==='all'?'all':'category:'+button.dataset.category;selectScope()}
  else if(e.target.closest('#add-category')){openCreate('category')}
});
document.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => {
  view = b.dataset.view;
  filter = "all";
  selectScope();
});
function newNote() {
  if (desktop && !projects.length) {
    openProject().catch(showError);
    return;
  }
  const p=projects.find(p=>p.id===project)||projects[0];
  if(!p){openCreate('project');return}
  project=p.id;
  if(view!=='section'||!p.sections.includes(section)){section='';view='project'}
  const category=p.categories.includes(filter.slice(9))?filter.slice(9):'';
  filter='all';
  const n = { id: crypto.randomUUID(), project, section, type: category, title: "Untitled note", preview: "A fresh page for your next thought.", body: "<p><br></p>", tag: "New", time: "Just now", updatedAt: (new Date()).toISOString(), star: false, label: "A new thought" };
  notes.unshift(n);
  selected = n.id;
  persist();
  render();
  $("#note-title").focus();
  const range = document.createRange();
  range.selectNodeContents($("#note-title"));
  window.getSelection().removeAllRanges();
  window.getSelection().addRange(range);
}
$("#new-note").onclick = newNote;
$("#star-note").onclick = () => {
  const n = notes.find((n2) => n2.id === selected);
  if (!n) return;
  n.star = !n.star;
  persist();
  renderProjects();
  renderList();
  $("#star-note").classList.toggle("starred", n.star);
  $("#star-note").setAttribute("aria-label", n.star ? "Unstar note" : "Star note");
  toast(n.star ? "Added to starred notes" : "Removed from starred notes");
};
$("#sort").onclick = () => {
  ascending = !ascending;
  $("#sort span").textContent = ascending ? "Oldest first" : "Last edited";
  renderList();
};
$('#workspace').onclick=()=>{
  const collapsed=$('.app').classList.toggle('sidebar-hidden'),label=collapsed?'Expand sidebar':'Collapse sidebar';
  $('#workspace').setAttribute('aria-expanded',String(!collapsed));
  $('#workspace').setAttribute('aria-label',label);$('#workspace').title=label;
};
$("#expand-note").onclick = () => {
  $(".app").classList.toggle("focus-mode");
  $("#expand-note").setAttribute("aria-pressed", $(".app").classList.contains("focus-mode"));
};
$("#more-note").onclick = () => {
  const menu = $("#note-menu");
  menu.hidden = !menu.hidden;
  $("#more-note").setAttribute("aria-expanded", !menu.hidden);
};
function closeMenu() {
  $("#note-menu").hidden = true;
  $("#more-note").setAttribute("aria-expanded", "false");
}
$("#duplicate-note").onclick = () => {
  const n = notes.find((n2) => n2.id === selected);
  if (!n) return;
  const copy = { ...n, id: crypto.randomUUID(), diskId: void 0, title: n.title + " (copy)", time: "Just now", updatedAt: (new Date()).toISOString() };
  notes.unshift(copy);
  selected = copy.id;
  persist();
  closeMenu();
  render();
};
let deletedNote;
$("#delete-note").onclick = () => {
  deletedNote = notes.find((n) => n.id === selected);
  notes = notes.filter((n) => n.id !== selected);
  persist();
  closeMenu();
  selectScope();
  toast("Note deleted. Press Ctrl / Cmd + Z to restore.");
};
$("#export-note").onclick = async () => {
  if (desktop) {
    const n2 = notes.find((n3) => n3.id === selected);
    if (!n2) return;
    try {
      const path = await save({ defaultPath: (n2.title || "note").replace(/[^\w -]/g, "") + ".md", filters: [{ name: "Markdown", extensions: ["md"] }] });
      if (path) {
        await invoke("export_text", { path, content: "# " + n2.title + "\n\n" + (n2.markdown ?? toMarkdown(n2.body)) });
        toast("Note exported");
      }
      closeMenu();
    } catch (error) {
      showError(error);
    }
    return;
  }
  const n = notes.find((n2) => n2.id === selected);
  if (!n) return;
  const blob = new Blob([n.title + "\n\n" + $("#note-body").innerText], { type: "text/plain" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url;
  a.download = (n.title || "note").replace(/[^\w -]/g, "") + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
  closeMenu();
  toast("Note exported");
};
$('#normal-text').onmousedown=event=>event.preventDefault();
$('#normal-text').onclick=()=>{
  const editor=$('#note-body');editorSelection.restore();
  document.execCommand('removeFormat',false,null);
  document.execCommand('formatBlock',false,'p');
  // Paragraph formatting can leave a surrounding quote container in place.
  for(let depth=0;depth<8;depth++){
    const anchor=window.getSelection()?.anchorNode;
    const element=anchor?.nodeType===Node.ELEMENT_NODE?anchor:anchor?.parentElement;
    const quote=element?.closest('blockquote');
    if(!quote||!editor.contains(quote))break;
    document.execCommand('outdent',false,null);
    if(quote.contains(window.getSelection()?.anchorNode))break;
  }
  saveEditor();
};
document.querySelectorAll("[data-format]").forEach((b) => {
  b.onmousedown = (e) => e.preventDefault();
  b.onclick = () => {
    editorSelection.restore();
    document.execCommand(b.dataset.format, false, b.dataset.value || null);
    saveEditor();
  };
});
$("#insert-check").onmousedown = (e) => e.preventDefault();
$("#insert-check").onclick = () => {
  const current=editorSelection.restore(),text=current.toString(),id='task-'+crypto.randomUUID();
  document.execCommand('insertHTML',false,`<div class="check-row" id="${id}"><input type="checkbox" contenteditable="false" aria-label="Complete task"><span class="task-text" contenteditable="true" role="textbox" aria-label="Task text">${text?esc(text):'<br>'}</span></div>`);
  const row=document.getElementById(id),target=row?.querySelector('.task-text');
  if(target){
    row.removeAttribute('id');target.focus({preventScroll:true});
    const range=document.createRange();range.selectNodeContents(target);range.collapse(!text);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    editorSelection.capture();
  }
  saveEditor();
};
$("#insert-code").onmousedown = (e) => e.preventDefault();
$("#insert-code").onclick = () => {
  const range=editorSelection.restore(),text=range.toString();
  if(!range.collapsed&&!text.includes('\n'))document.execCommand('insertHTML',false,`<code>${esc(text)}</code>`);
  else document.execCommand("formatBlock", false, "pre");
  saveEditor();
};
$("#insert-rule").onmousedown = (e) => e.preventDefault();
$("#insert-rule").onclick = () => {
  editorSelection.restore();
  document.execCommand("insertHorizontalRule");
  saveEditor();
};
function openSearch() {
  $("#search-dialog").showModal();
  $("#search-input").value = "";
  search();
  $("#search-input").focus();
}
function search() {
  const query = $("#search-input").value.toLowerCase().trim();
  const results = notes.filter((n) => !query || (n.title + " " + n.preview + " " + n.section).toLowerCase().includes(query));
  $("#search-results").innerHTML = results.length ? results.map((n) => `<button class="search-result" data-result="${esc(n.id)}">${esc(n.title)}<small>${esc(projects.find((p) => p.id === n.project)?.name || "Project")} / ${esc(n.section)} · ${esc(n.type)}</small></button>`).join("") : '<div class="empty-state">No notes match that search.</div>';
}
$("#search-trigger").onclick = openSearch;
$("#close-search").onclick = () => $("#search-dialog").close();
$('#search-dialog').addEventListener('click',event=>{
  const dialog=event.currentTarget;
  if(event.target!==dialog)return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom){
    dialog.close();
  }
});
$("#search-input").oninput = search;
$("#search-results").onclick = (e) => {
  const b = e.target.closest("[data-result]");
  if (!b) return;
  const n = notes.find((n2) => String(n2.id) === b.dataset.result);
  project = n.project;
  section = n.section;
  selected = n.id;
  view = "section";
  filter = "all";
  $("#search-dialog").close();
  render();
};
function openCreate(mode) {
  if (mode === "project") {
    openProject().catch(showError);
    return;
  }
  if (!projects.length) return;
  createMode = mode;
  $("#create-title").textContent = mode === "category" ? "Create category" : "Create section";
  $("#create-name").value = "";
  $("#create-dialog").showModal();
  $("#create-name").focus();
}
$("#add-project").onclick = () => openProject().catch(showError);
$("#cancel-create").onclick = () => $("#create-dialog").close();
$('#create-form').onsubmit=e=>{
  e.preventDefault();const name=$('#create-name').value.trim();if(!name)return;
  {
    const p=projects.find(p=>p.id===project)||projects[0];
    if(!p)return;const names=createMode==='section'?p.sections:p.categories;
    if(names.some(value=>value.toLowerCase()===name.toLowerCase())){toast('That name already exists');return}
    names.push(name);
    if(createMode==='section'){project=p.id;section=name;view='section';collapsedProjects.delete(p.id)}
  }
  filter='all';persist();$('#create-dialog').close();selectScope();
};
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu-wrap")) closeMenu();
});
document.addEventListener("keydown", (e) => {
  const typing = e.target.closest('input,textarea,select,[contenteditable="true"]');
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (!$("#search-dialog").open) openSearch();
  }
  if (!typing && !document.querySelector("dialog[open]") && e.key.toLowerCase() === "n" && !e.ctrlKey && !e.metaKey) newNote();
  if (!typing && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && deletedNote) {
    e.preventDefault();
    notes.unshift(deletedNote);
    selected = deletedNote.id;
    deletedNote = null;
    persist();
    render();
    toast("Note restored");
  }
  if (e.key === "Escape") closeMenu();
});
function acceptProject(opened) {
  const d = opened.document;
  const p = { id: opened.id, name: d.name, sections: d.sections, categories: [...new Set([...(d.categories||[]),...d.notes.map(n=>n.type).filter(Boolean)])], path: opened.path };
  projects = projects.filter((p2) => p2.id !== opened.id);
  projects.push(p);
  notes = notes.filter((n) => n.project !== opened.id);
  for (const n of d.notes) {
    const html = toHtml(n.body), element = document.createElement("div");
    element.innerHTML = html;
    notes.push({ id: p.id + ":" + n.id, diskId: n.id, project: p.id, section: n.section, type: n.type, title: n.title, star: n.star, updatedAt: n.updatedAt, markdown: n.body, body: html, preview: element.textContent.replace(/\s+/g, " ").slice(0, 150), tag: n.type, time: n.updatedAt ? new Date(n.updatedAt).toLocaleDateString() : "Imported", label: "Project notes" });
  }
  revisions.set(p.id, opened.revision);
  snapshots.set(p.id, JSON.stringify(documentFor(p)));
  return p;
}
async function openProject() {
  if (!desktop) {
    toast("Open the desktop app to choose a project folder. Notes will save in that folder’s DOC.md.");
    return;
  }
  await queue.flush();
  const folder = await open({ directory: true, multiple: false, title: "Open project folder — uses DOC.md" });
  if (!folder) return;
  const opened = await invoke("open_project", { folder });
  const p = acceptProject(opened);
  project = p.id;
  section = "";
  view = "project";
  collapsedProjects.delete(p.id);
  filter = "all";
  selected = void 0;
  selectScope();
  if (opened.revision === "missing") {
    snapshots.delete(p.id);
    persist();
    await queue.flush();
  }
  selectScope();
  dismissError();
  toast("Opened " + p.name + " · DOC.md");
}
async function exportRecovery() {
  const pending = [...queue.pending.keys()];
  const ids = pending.length ? pending : [project];
  for (const id of ids) {
    const p = projects.find((p2) => p2.id === id);
    if (!p) continue;
    const path = await save({ title: "Export unsaved project notes", defaultPath: p.name.replace(/[^\w -]/g, "") + "-DOC.recovered.md", filters: [{ name: "Markdown", extensions: ["md"] }] });
    if (!path) return;
    await invoke("export_document", { path, document: documentFor(p) });
  }
  toast("Recovery files exported. Your pending edits are still in the app.");
}
async function reloadProject() {
  if (!desktop || !projects.length) return;
  if (queue.running) try {
    await queue.running;
  } catch {
  }
  if (queue.pending.has(project)) {
    const discard = await ask("This project has unsaved edits. Reloading discards them. Export unsaved notes first if you need to keep them.", { title: "Reload DOC.md?", kind: "warning", okLabel: "Discard edits and reload", cancelLabel: "Keep editing" });
    if (!discard) return;
  }
  const opened = await invoke("reload_project", { id: project });
  queue.discard(project);
  const p = acceptProject(opened);
  if (!p.sections.includes(section)){section="";view="project"}
  selectScope();
  dismissError();
  if (queue.pending.size) await queue.flush();
  $("#save-status").textContent = "Loaded from DOC.md";
  toast("Reloaded DOC.md");
}
let settingsBusy=false;
function renderProjectSettings(id){
  const p=projects.find(p=>p.id===id)||projects[0];if(!p)return;
  $('#settings-project').innerHTML=projects.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  $('#settings-project').value=p.id;
  $('#settings-project-path').textContent=p.path||'Browser preview';
  $('#settings-category-count').textContent=p.categories.length;
  $('#settings-section-count').textContent=p.sections.length;
  $('#settings-sections').innerHTML=p.sections.length?p.sections.map(section=>{
    const count=notes.filter(n=>n.project===p.id&&n.section===section).length;
    return `<div class="settings-category-row"><div><span>${esc(section)}</span><small>${count} ${count===1?'note':'notes'}</small></div><button class="category-remove" data-remove-section="${esc(section)}" aria-label="Remove section ${esc(section)}">Remove</button></div>`;
  }).join(''):'<div class="settings-empty">No sections in this project yet.</div>';
  $('#settings-categories').innerHTML=p.categories.length?p.categories.map(category=>{
    const count=notes.filter(n=>n.project===p.id&&n.type===category).length;
    return `<div class="settings-category-row"><div><span>${esc(category)}</span><small>${count} ${count===1?'note':'notes'}</small></div><button class="category-remove" data-remove-category="${esc(category)}" aria-label="Remove category ${esc(category)}">Remove</button></div>`;
  }).join(''):'<div class="settings-empty">No categories in this project yet.</div>';
}
function confirmRemoval(title,description,label){
  return new Promise(resolve=>{
    const dialog=$('#warning-dialog');
    $('#warning-title').textContent=title;$('#warning-description').textContent=description;$('#confirm-warning').textContent=label;
    const finish=confirmed=>{dialog.close();dialog.removeEventListener('cancel',cancel);resolve(confirmed)};
    const cancel=event=>{event.preventDefault();finish(false)};
    $('#cancel-warning').onclick=()=>finish(false);$('#confirm-warning').onclick=()=>finish(true);
    dialog.addEventListener('cancel',cancel);dialog.showModal();$('#cancel-warning').focus();
  });
}
async function withProjectSettings(action){
  if(settingsBusy)return;settingsBusy=true;$('#settings-status').textContent='';
  const controls=[...$('#project-settings-dialog').querySelectorAll('button,select')];controls.forEach(control=>control.disabled=true);
  try{await action()}catch(error){$('#settings-status').textContent=String(error);if(queue.error)showError(error)}
  finally{settingsBusy=false;controls.forEach(control=>control.disabled=false)}
}
$('#project-settings').onclick=()=>{
  if(!projects.length)return;renderProjectSettings(project);$('#settings-status').textContent='';$('#project-settings-dialog').showModal();
};
$('#settings-project').onchange=event=>{renderProjectSettings(event.target.value);$('#settings-status').textContent=''};
$('#close-project-settings').onclick=()=>$('#project-settings-dialog').close();
$('#project-settings-dialog').addEventListener('cancel',event=>{if(settingsBusy)event.preventDefault()});
$('#settings-categories').onclick=event=>{
  const button=event.target.closest('[data-remove-category]');if(!button)return;
  const id=$('#settings-project').value,category=button.dataset.removeCategory;
  withProjectSettings(async()=>{
    const p=projects.find(p=>p.id===id);if(!p||!p.categories.includes(category))return;
    const count=notes.filter(n=>n.project===id&&n.type===category).length;
    if(!await confirmRemoval(`Remove “${category}”?`,`${count} ${count===1?'note will':'notes will'} become uncategorized in “${p.name}”. No notes will be deleted.`,'Remove category'))return;
    if(desktop)await queue.flush();
    p.categories=p.categories.filter(value=>value!==category);
    for(const note of notes)if(note.project===id&&note.type===category){note.type='';note.updatedAt=new Date().toISOString()}
    filter='all';persist();selectScope();renderProjectSettings(id);
    if(desktop)await queue.flush();
    $('#settings-status').textContent='Category removed. All notes were kept.';
  });
};
$('#settings-sections').onclick=event=>{
  const button=event.target.closest('[data-remove-section]');if(!button)return;
  const id=$('#settings-project').value,removedSection=button.dataset.removeSection;
  withProjectSettings(async()=>{
    const p=projects.find(p=>p.id===id);if(!p||!p.sections.includes(removedSection))return;
    const count=notes.filter(n=>n.project===id&&n.section===removedSection).length;
    if(!await confirmRemoval(`Remove “${removedSection}”?`,`${count} ${count===1?'note will':'notes will'} move to the project level in “${p.name}”. Categories will be kept. No notes will be deleted.`,'Remove section'))return;
    if(desktop)await queue.flush();
    p.sections=p.sections.filter(value=>value!==removedSection);
    for(const note of notes)if(note.project===id&&note.section===removedSection){note.section='';note.updatedAt=new Date().toISOString()}
    if(deletedNote?.project===id&&deletedNote.section===removedSection)deletedNote.section='';
    if(project===id&&view==='section'&&section===removedSection){section='';view='project'}
    filter='all';persist();selectScope();renderProjectSettings(id);
    if(desktop)await queue.flush();
    $('#settings-status').textContent='Section removed. All notes were kept at the project level.';
  });
};
$('#remove-project').onclick=()=>{
  const id=$('#settings-project').value;
  withProjectSettings(async()=>{
    const p=projects.find(p=>p.id===id);if(!p)return;
    if(!await confirmRemoval(`Remove “${p.name}”?`,'This removes the project from your workspace. Its folder, DOC.md, and backups stay on disk. You can open the folder again later.','Remove project'))return;
    if(desktop){await queue.flush();await invoke('forget_project',{id})}
    projects=projects.filter(p=>p.id!==id);notes=notes.filter(n=>n.project!==id);
    snapshots.delete(id);revisions.delete(id);collapsedProjects.delete(id);
    if(deletedNote?.project===id)deletedNote=null;
    if(project===id){project=projects[0]?.id;section='';view=project?'project':'all'}
    filter='all';selected=undefined;
    if(!desktop)persist();selectScope();$('#project-settings-dialog').close();
    toast('Project removed from workspace. Files were kept.');
  });
};
async function setupWindow(){
  document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('using-keyboard')});
  document.addEventListener('pointerdown',()=>document.body.classList.remove('using-keyboard'));
  if(!desktop)return;
  document.body.classList.add('desktop');
  const win=getCurrentWindow();
  $('#window-minimize').onclick=()=>win.minimize().catch(showError);
  $('#window-maximize').onclick=()=>win.toggleMaximize().catch(showError);
  $('#window-close').onclick=()=>win.close().catch(showError);
  const update=async()=>{const maximized=await win.isMaximized();$('#window-maximize').setAttribute('aria-label',maximized?'Restore window':'Maximize window');$('#window-maximize').innerHTML=maximized?'<svg viewBox="0 0 16 16"><path d="M5 3h8v8M3 5h8v8H3Z"/></svg>':'<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9"/></svg>'};
  await update();await win.onResized(()=>update().catch(showError));
}
async function boot() {
  await setupTheme();
  $("#reload-project").onclick = () => reloadProject().catch(showError);
  $("#retry-save").onclick = () => queue.retry().then(dismissError).catch(showError);
  $("#recover-project").onclick = () => exportRecovery().catch(showError);
  $("#note-body").addEventListener("click", (e) => {
    if (e.target.closest("a")) e.preventDefault();
  });
  if (!desktop) {
    projects.forEach(p=>p.categories=[...new Set([...(p.categories||[]),...notes.filter(n=>n.project===p.id).map(n=>n.type).filter(Boolean)])]);
    project=projects[0]?.id;view=project?'project':'all';
    await setupWindow();render();
    return;
  }
  $(".app").inert = true;
  $("#save-status").textContent = "Opening workspace…";
  try {
    await setupWindow();
    let closing = false;
    await getCurrentWindow().onCloseRequested(async (event) => {
      event.preventDefault();
      if (closing) return;
      closing = true;
      try {
        await queue.flush();
        await themeSave;
        await getCurrentWindow().destroy();
      } catch (error) {
        showError(error);
        await message("The app stayed open because DOC.md could not be saved. Retry the save or export your unsaved notes before closing.", { title: "Unsaved project notes", kind: "warning" });
      } finally {
        closing = false;
      }
    });
    const loaded = await invoke("load_workspace");
    loaded.projects.forEach(acceptProject);
    if (projects.length) {
      project = projects[0].id;
      section = "";
      view = "project";
    } else {
      view = "all";
      section = "";
      project = void 0;
    }
    selected = void 0;
    selectScope();
    $("#save-status").textContent = projects.length ? "Loaded from DOC.md" : "Open a project to begin";
    if (loaded.errors.length) showError("Some projects could not be loaded. " + loaded.errors.join("\n"));
    if (!projects.length) $("#note-list").innerHTML = '<div class="empty-state">Your projects start here.<br>Open a folder to load or create its DOC.md.</div>';
  } catch (error) {
    showError(error);
    render();
  } finally {
    $(".app").inert = false;
  }
}
await boot();
