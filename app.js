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
const desktop = isTauri();
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.file}</svg>`;
const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function hydrate() {
  document.querySelectorAll("[data-icon]").forEach((el) => el.innerHTML = icon(el.dataset.icon));
}
hydrate();
const initialProjects = [{ id: "reader", name: "Documentation reader", mark: "▤", sections: ["Overview", "Frontend", "Backend"] }, { id: "portfolio", name: "Personal portfolio", mark: "◈", sections: ["Overview", "Frontend"] }, { id: "api", name: "Side project API", mark: "⌘", sections: ["Overview", "Backend"] }];
const initialNotes = [
  { id: 1, project: "reader", section: "Frontend", type: "Common", title: "Interface direction & principles", preview: "A calm reading experience. Less chrome, more room for the content that matters.", tag: "Design", time: "10:42 AM", star: true, label: "The starting point", body: `<p>The goal is simple: make technical documentation feel a little less like work. A quiet interface that gets out of the way, so the content can do its thing.</p><h3>A few principles to build around</h3><ul><li><strong>Content comes first.</strong> Everything else is supporting cast.</li><li><strong>Keep navigation predictable.</strong> You should always know where you are.</li><li><strong>Make room to breathe.</strong> Generous spacing, comfortable line lengths.</li><li><strong>Small details, real purpose.</strong> No decoration for decoration’s sake.</li></ul><div class="callout"><div class="callout-title">${icon("bulb")} A note to future me</div>If a UI element needs an explanation, it probably needs another pass. Start with the simplest version and see how far it gets us.</div><h3>The reading layout</h3><p>Going with a three-column layout: navigation on the left, the document in the middle, and an on-page outline on the right. The outline should collapse on smaller screens.</p><p>Keep the content width around <code>720px</code>. Enough room for code blocks, without making paragraphs feel endless.</p>` },
  { id: 2, project: "reader", section: "Frontend", type: "To-do", title: "Build the component foundation", preview: "Start with the pieces we’ll use everywhere. Buttons, inputs, and the navigation shell.", tag: "Components", time: "9:18 AM", star: false, label: "Next up", body: '<p>Build a small set of reusable components before putting the reading view together.</p><h3>The first pass</h3><label class="check-row"><input type="checkbox" checked><span>Set up color and spacing tokens</span></label><label class="check-row"><input type="checkbox" checked><span>Build the button variants</span></label><label class="check-row"><input type="checkbox"><span>Create the search input and empty states</span></label><label class="check-row"><input type="checkbox"><span>Build the project navigation</span></label><label class="check-row"><input type="checkbox"><span>Check keyboard focus and contrast</span></label><h3>Keep it small</h3><p>Only add variants once a real use case needs them.</p>' },
  { id: 3, project: "reader", section: "Frontend", type: "Problem", title: "Code blocks overflow on resize", preview: "Long lines break the document width when the sidebar is expanded.", tag: "Open", time: "Yesterday", star: false, label: "Needs a closer look", body: "<p>Code blocks push the document outside its column when the navigation sidebar expands.</p><h3>How to reproduce</h3><ul><li>Open a document with a long code example.</li><li>Reduce the window to 1024px.</li><li>Expand the project navigation.</li></ul><h3>Likely cause</h3><p>The grid child keeps its intrinsic minimum width. Try <code>min-width: 0</code> on the document column and horizontal scrolling on the code block.</p><pre>.document-column { min-width: 0; }\npre { overflow-x: auto; }</pre>" },
  { id: 4, project: "reader", section: "Frontend", type: "Decision", title: "Use a local-first approach", preview: "Notes should feel instant. Persist locally first, then think about sync.", tag: "Architecture", time: "Yesterday", star: true, label: "A decision worth keeping", body: "<p>Store notes locally first. Opening a project and editing a note should work without a network connection.</p><h3>Why this makes sense</h3><ul><li>Fast reads and writes.</li><li>No sign-in required to get started.</li><li>Offline work stays possible.</li></ul><h3>Trade-offs</h3><p>Device-to-device sync needs its own design. For now, provide an export so notes can move with the project.</p>" },
  { id: 5, project: "reader", section: "Frontend", type: "Common", title: "Keyboard shortcuts to support", preview: "A few shortcuts that make moving around feel natural.", tag: "Interaction", time: "Dec 8", star: false, label: "The little details", body: "<p>The main workflows should work without reaching for the mouse.</p><h3>Start here</h3><ul><li><strong>Ctrl / Cmd + K:</strong> find any note.</li><li><strong>N:</strong> create a new note.</li><li><strong>Escape:</strong> close an open menu or dialog.</li><li><strong>Ctrl / Cmd + B:</strong> format selected text in bold.</li></ul><p>Single-key shortcuts should never interrupt typing in the editor.</p>" },
  { id: 6, project: "reader", section: "Frontend", type: "To-do", title: "Polish the empty states", preview: "A new project should feel like a beginning, not a blank wall.", tag: "Design", time: "Dec 7", star: false, label: "Room to improve", body: '<p>Help the next action feel obvious when there’s nothing here yet.</p><label class="check-row"><input type="checkbox"><span>First project: add a clear note action</span></label><label class="check-row"><input type="checkbox"><span>No search results: keep the query visible</span></label><label class="check-row"><input type="checkbox"><span>No problems: a quiet, positive state</span></label>' },
  ...["Project roadmap", "Reading experience goals", "Parser architecture", "API response conventions", "Portfolio content outline", "Authentication flow"].map((title, i) => ({ id: 7 + i, project: i < 4 ? "reader" : i === 4 ? "portfolio" : "api", section: i < 2 ? "Overview" : i < 4 ? "Backend" : "Overview", type: i === 0 ? "To-do" : "Common", title, preview: "Working notes and ideas for the next iteration.", tag: "Planning", time: "Dec 6", star: false, label: "Work in progress", body: `<p>${title}. Capture the decisions, open questions, and next steps here.</p><h3>Things to work through</h3><ul><li>Define the scope for the first version.</li><li>Keep the implementation simple.</li><li>Write down decisions as we go.</li></ul>` }))
];
let projects = desktop ? [] : initialProjects, notes = desktop ? [] : initialNotes;
if (!desktop) try {
  const saved = JSON.parse(localStorage.getItem("project-notebook-v1"));
  if (saved?.projects?.length && Array.isArray(saved.notes)) {
    projects = saved.projects;
    notes = saved.notes;
  }
} catch {
}
let project = "reader", section = "Frontend", filter = "all", view = "section", selected = notes.find((n) => n.project === project && n.section === section)?.id || notes[0]?.id, ascending = false, createMode = "project", toastTimer;
const revisions = /* @__PURE__ */ new Map();
const snapshots = /* @__PURE__ */ new Map();
const queue = new SaveQueue(async (id, document2) => {
  const revision = await invoke("save_project", { id, expectedRevision: revisions.get(id), document: document2 });
  revisions.set(id, revision);
}, (status, error) => {
  $("#save-status").textContent = { pending: "Unsaved changes", saving: "Saving DOC.md…", saved: "All changes saved", error: "Save failed — edits kept" }[status];
  $("#storage-label").textContent = status === "saved" ? "Saved to DOC.md" : status === "error" ? "Unsaved changes" : "Saving to DOC.md…";
  if (error) showError(error);
});
function documentFor(p) {
  return { name: p.name, sections: [...p.sections], notes: notes.filter((n) => n.project === p.id).map((n) => ({ id: String(n.diskId ?? n.id), section: n.section, type: n.type, title: n.title, star: n.star, updatedAt: n.updatedAt || "", body: n.markdown ?? toMarkdown(n.body) })) };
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
const kindIcon = (t) => ({ "Common": "file", "To-do": "check-circle", "Problem": "alert", "Decision": "branch" })[t];
function visibleNotes() {
  let list = notes.filter((n) => (view === "all" || view === "starred" && n.star || view === "section" && n.project === project && n.section === section) && (filter === "all" || n.type === filter));
  if (desktop) list.sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0));
  if (desktop) list.sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0));
  return ascending ? list.slice().reverse() : list;
}
function renderProjects() {
  $("#projects").innerHTML = projects.map((p) => `<button class="project-button" data-project="${esc(p.id)}"><span class="project-emoji">${esc(p.mark)}</span>${esc(p.name)}<span class="chevron">${icon(p.id === project ? "down" : "chevron")}</span></button>${p.id === project ? `<div class="section-tree">${p.sections.map((s) => `<button class="${s === section && view === "section" ? "selected" : ""}" data-section="${esc(s)}">${icon(s === "Frontend" ? "code" : s === "Backend" ? "server" : "globe")}${esc(s)}<span>${notes.filter((n) => n.project === p.id && n.section === s).length}</span></button>`).join("")}<button class="add-section" id="add-section">${icon("plus")}Add section</button></div>` : ""}`).join("");
  $("#total-count").textContent = notes.length;
  $("#star-count").textContent = notes.filter((n) => n.star).length;
}
function renderHeader() {
  const p = projects.find((p2) => p2.id === project) || projects[0] || { name: "Your workspace" };
  $("#project-label").textContent = view === "section" ? p.name : "Your workspace";
  $("#section-title").innerHTML = `${esc(view === "all" ? "All notes" : view === "starred" ? "Starred notes" : section)}<span class="title-dot">.</span>`;
  $("#section-description").textContent = view === "all" ? "Every thought, across every project." : view === "starred" ? "The notes you want to keep close." : { Frontend: "The interface, the interactions, and all the little details.", Backend: "The logic, the data, and everything behind the scenes.", Overview: "The big picture, the milestones, and where it all begins." }[section] || "Ideas, open questions, and the next steps.";
  $("#breadcrumb-project").textContent = p.name;
  $("#breadcrumb-section").textContent = view === "section" ? section : view === "all" ? "All notes" : "Starred";
  $("#footer-project").textContent = p.name;
  $("#footer-section").textContent = section;
  $("#section-count").textContent = notes.filter((n) => view === "all" || view === "starred" && n.star || view === "section" && n.project === project && n.section === section).length;
  document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b.dataset.filter === filter));
}
function renderList() {
  const list = visibleNotes();
  $("#list-heading").textContent = `${list.length} ${list.length === 1 ? "note" : "notes"}`;
  $("#note-list").innerHTML = list.length ? list.map((n) => `<button class="note-card ${n.id === selected ? "active" : ""}" data-note="${esc(n.id)}" aria-pressed="${n.id === selected}"><div class="card-top ${n.type === "Problem" ? "problem" : n.type === "To-do" ? "todo" : ""}">${icon(kindIcon(n.type))}${esc(n.type)}${n.star ? `<span class="card-star">${icon("star")}</span>` : ""}</div><h3>${esc(n.title || "Untitled note")}</h3><p>${esc(n.preview)}</p><div class="card-bottom"><span>${esc(n.time)}</span><span class="card-tag">${esc(n.tag)}</span></div></button>`).join("") : '<div class="empty-state">No notes here yet.<br>Create a note to get started.</div>';
}
function renderEditor() {
  const n = notes.find((n2) => n2.id === selected);
  $(".document").style.visibility = n ? "visible" : "hidden";
  $(".editor-top").style.visibility = n ? "visible" : "hidden";
  if (!n) {
    $("#word-count").textContent = "0";
    return;
  }
  $("#note-title").textContent = n.title;
  $("#note-body").innerHTML = desktop ? toHtml(n.markdown ?? toMarkdown(n.body)) : n.body;
  enableTasks($("#note-body"));
  $("#note-type").value = n.type;
  $("#note-type-icon").innerHTML = icon(kindIcon(n.type));
  $("#document-label").textContent = n.label;
  $("#note-date").textContent = n.time.includes(":") ? `Edited today at ${n.time}` : `Edited ${n.time.toLowerCase()}`;
  $("#star-note").classList.toggle("starred", n.star);
  $("#star-note").setAttribute("aria-label", n.star ? "Unstar note" : "Star note");
  countWords();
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
function countWords() {
  const text = $("#note-body").innerText.trim();
  $("#word-count").textContent = text ? text.split(/\s+/).length : 0;
}
function saveEditor() {
  const n = notes.find((n2) => n2.id === selected);
  if (!n) return;
  n.title = $("#note-title").innerText.replace(/\n/g, " ");
  n.body = $("#note-body").innerHTML;
  n.markdown = toMarkdown(n.body);
  n.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  n.preview = $("#note-body").innerText.replace(/\s+/g, " ").slice(0, 150);
  n.time = (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  countWords();
  persist();
  renderList();
}
$("#note-title").addEventListener("input", saveEditor);
$("#note-title").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("#note-body").focus();
  }
});
$("#note-body").addEventListener("input", saveEditor);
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
$("#projects").addEventListener("click", (e) => {
  const p = e.target.closest("[data-project]"), s = e.target.closest("[data-section]");
  if (p) {
    project = p.dataset.project;
    section = projects.find((x) => x.id === project).sections[0];
    view = "section";
    filter = "all";
    selectScope();
  } else if (s) {
    section = s.dataset.section;
    view = "section";
    filter = "all";
    selectScope();
  } else if (e.target.closest("#add-section")) openCreate("section");
});
$("#note-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-note]");
  if (b) {
    selected = notes.find((n) => String(n.id) === b.dataset.note)?.id;
    renderList();
    renderEditor();
  }
});
document.querySelectorAll("[data-filter]").forEach((b) => b.onclick = () => {
  filter = b.dataset.filter;
  selectScope();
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
  filter = "all";
  view = "section";
  const n = { id: crypto.randomUUID(), project, section, type: "Common", title: "Untitled note", preview: "A fresh page for your next thought.", body: "<p><br></p>", tag: "New", time: "Just now", updatedAt: (/* @__PURE__ */ new Date()).toISOString(), star: false, label: "A new thought" };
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
$("#note-type").onchange = (e) => {
  const n = notes.find((n2) => n2.id === selected);
  if (!n) return;
  n.type = e.target.value;
  $("#note-type-icon").innerHTML = icon(kindIcon(n.type));
  persist();
  selectScope();
};
$("#sort").onclick = () => {
  ascending = !ascending;
  $("#sort span").textContent = ascending ? "Oldest first" : "Last edited";
  renderList();
};
$("#toggle-sidebar").onclick = () => $(".app").classList.toggle("sidebar-hidden");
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
  const copy = { ...n, id: crypto.randomUUID(), diskId: void 0, title: n.title + " (copy)", time: "Just now", updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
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
document.querySelectorAll("[data-format]").forEach((b) => {
  b.onmousedown = (e) => e.preventDefault();
  b.onclick = () => {
    $("#note-body").focus();
    document.execCommand(b.dataset.format, false, b.dataset.value || null);
    saveEditor();
  };
});
$("#insert-check").onmousedown = (e) => e.preventDefault();
$("#insert-check").onclick = () => {
  $("#note-body").focus();
  document.execCommand("insertHTML", false, '<label class="check-row"><input type="checkbox"><span>New task</span></label><p><br></p>');
  saveEditor();
};
$("#insert-code").onmousedown = (e) => e.preventDefault();
$("#insert-code").onclick = () => {
  $("#note-body").focus();
  document.execCommand("formatBlock", false, "pre");
  saveEditor();
};
$("#insert-rule").onmousedown = (e) => e.preventDefault();
$("#insert-rule").onclick = () => {
  $("#note-body").focus();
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
  if (desktop && mode === "project") {
    openProject().catch(showError);
    return;
  }
  if (!projects.length) return;
  createMode = mode;
  $("#create-title").textContent = mode === "project" ? "Create project" : "Create section";
  $("#create-name").value = "";
  $("#create-dialog").showModal();
  $("#create-name").focus();
}
$("#add-project").onclick = () => openCreate("project");
$("#cancel-create").onclick = () => $("#create-dialog").close();
$("#create-form").onsubmit = (e) => {
  e.preventDefault();
  const name = $("#create-name").value.trim();
  if (!name) return;
  if (createMode === "project") {
    project = "project-" + Date.now();
    projects.push({ id: project, name, mark: "◈", sections: ["Overview", "Frontend", "Backend"] });
    section = "Overview";
  } else {
    const p = projects.find((p2) => p2.id === project);
    if (p.sections.some((s) => s.toLowerCase() === name.toLowerCase())) {
      toast("A section with that name already exists");
      return;
    }
    p.sections.push(name);
    section = name;
  }
  filter = "all";
  view = "section";
  persist();
  $("#create-dialog").close();
  selectScope();
};
$("#workspace").onclick = () => {
  view = "all";
  filter = "all";
  selectScope();
};
$("#settings").onclick = () => {
  if (desktop) {
    const p = projects.find((p2) => p2.id === project);
    message(p ? "Notes: " + p.path + "\n\nEach project saves to its own DOC.md. A DOC.md.bak file keeps the previous version." : "Open a project folder to begin.", { title: "Project storage", kind: "info" }).catch(showError);
  } else toast("Browser preview · Open the desktop app to save to DOC.md.");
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
  const p = { id: opened.id, name: d.name, sections: d.sections, mark: "▤", path: opened.path };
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
    toast("Project folders are available in the desktop app.");
    return;
  }
  await queue.flush();
  const folder = await open({ directory: true, multiple: false, title: "Open project folder — uses DOC.md" });
  if (!folder) return;
  const opened = await invoke("open_project", { folder });
  const p = acceptProject(opened);
  project = p.id;
  section = p.sections[0];
  view = "section";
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
  if (!p.sections.includes(section)) section = p.sections[0];
  selectScope();
  dismissError();
  if (queue.pending.size) await queue.flush();
  $("#save-status").textContent = "Loaded from DOC.md";
  $("#storage-label").textContent = "DOC.md";
  toast("Reloaded DOC.md");
}
async function boot() {
  $("#open-project").onclick = () => openProject().catch(showError);
  $("#reload-project").onclick = () => reloadProject().catch(showError);
  $("#retry-save").onclick = () => queue.retry().then(dismissError).catch(showError);
  $("#recover-project").onclick = () => exportRecovery().catch(showError);
  $("#note-body").addEventListener("click", (e) => {
    if (e.target.closest("a")) e.preventDefault();
  });
  if (!desktop) {
    render();
    $("#storage-label").textContent = "Browser preview";
    return;
  }
  $(".app").inert = true;
  $("#save-status").textContent = "Opening workspace…";
  try {
    let closing = false;
    await getCurrentWindow().onCloseRequested(async (event) => {
      event.preventDefault();
      if (closing) return;
      closing = true;
      try {
        await queue.flush();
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
      section = projects[0].sections[0];
    } else {
      view = "all";
      section = "Overview";
      project = void 0;
    }
    selected = void 0;
    selectScope();
    $(".workspace-sub").textContent = "Your project workspace";
    $(".profile small").textContent = "One DOC.md per project";
    $(".local-note").innerHTML = '<span class="status-dot"></span>Your notes live with your code.';
    $("#storage-label").textContent = "DOC.md · Markdown";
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
