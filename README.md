# Project Notebook

A Rust + Tauri 2 desktop app for notes that belong to your projects. The desktop UI keeps projects, sections, and notes together. Each project saves its notes in **`DOC.md` in that project's folder**.

## Get a Windows build without local build tools

1. Push this directory to a GitHub repository on `main` or `master`. Include the `.github` directory, both `Cargo.lock` files, `package-lock.json`, and `src-tauri/icons`.
2. Open **Actions → Build desktop app**. A push starts it automatically; **Run workflow** also starts it manually.
3. Wait for the Windows job to finish. It runs JavaScript tests, Rust storage tests, formatting checks, and the Tauri release build.
4. From the run's **Artifacts** section, choose **Project-Notebook-Windows-x64-Portable** for the standalone executable, or **Project-Notebook-Windows-x64** for the installer. Unzip the portable download and run `project-notebook.exe` directly, or run `*-setup.exe` to install.

No repository secrets are required. The workflow uses GitHub's Windows runner and uploads artifacts; it does not publish a release. Pull requests also run the checks and build. Artifacts are retained for 30 days. This initial installer is unsigned. WebView2 is required; Tauri's Windows installer can bootstrap the runtime if it is missing.

The workflow has been prepared locally; it has not run on GitHub yet.

The portable executable needs no app installation and includes the UI, fonts, and icons. It uses the system WebView2 runtime, which must already be installed; the portable download does not bundle that runtime. Project notes still save to each project's `DOC.md`. Remembered project paths still use the OS application-data folder, so settings do not travel with the executable.

## Use the desktop app

- The **+** beside **Your projects** selects a project folder. The app opens that folder's `DOC.md`, or creates one when none exists.
- New projects start with no sections or categories. Notes can live directly in the project and remain uncategorized.
- Existing ordinary Markdown becomes one uncategorized **Imported DOC.md** note at the project level. Opening it does not rewrite it; the first edit converts it to the structured format below and backs up the original.
- Create your own sections using **Add section** and categories using **New category** at the top. Select a category there before creating a note to place the new note in that category. Categories belong to a project and are saved even if they have no notes. Existing sections and categories in older files are preserved.
- Click a project row to expand or collapse its sections. Click the app logo to collapse or expand the sidebar; keyboard focus indicators appear on interactive controls when navigating with Tab.
- The desktop window uses a matching custom titlebar with drag, minimize, maximize/restore, and close controls. Closing still waits for saves.
- Use the **sun/moon icon** at the top to switch between light and black appearances. With no saved preference, the initial appearance follows your system. The choice is remembered separately from project notes.
- The project **+** and logo remain accessible in the collapsed rail. There are no separate Open project, collapse, home, or settings buttons.
- Category controls appear once at the top and wrap into additional rows rather than showing a scrollbar.
- The gear beside **New note** opens **Project settings**. Choose a project to remove sections, categories, or the project from the workspace. Removal actions require confirmation. Section removal moves its notes to the project level and keeps their categories. Category removal keeps all affected notes as uncategorized; project removal saves pending edits, forgets its registered path, and leaves the folder, `DOC.md`, and backups intact. The folder can be opened again later.
- Edit titles and rich text, toggle tasks, star notes, and search across opened projects with **Ctrl/Cmd + K**. Press **N** outside an input to add a note.
- Edits autosave after a brief pause. Closing the window waits for pending writes. A failed save keeps the app open and offers retry and a Markdown recovery export.
- Use **↻** in the top bar to reload manual edits from disk. If there are unsaved edits, the app asks before discarding them.
- The note menu exports a single note as Markdown. **Export unsaved notes** exports each affected project's in-memory document to a separate recovery Markdown file; it does not discard pending edits.

Project paths are remembered in the OS application-data folder (`workspace.json`). Notes are not stored there or in browser storage in the desktop app. Browser preview mode retains the original sample data and uses browser storage; it cannot access project folders.

The appearance preference is stored beside `workspace.json` in `settings.json` (on Windows, `%APPDATA%\dev.projectnotebook.desktop\settings.json`). A browser-storage copy avoids a light flash on startup and supports the browser preview.

## DOC.md format

[examples/DOC.md](examples/DOC.md) is a complete example. The file is UTF-8 Markdown with versioned JSON metadata inside HTML comments, so the text remains readable in a code editor and Markdown viewer.

```markdown
<!-- project-notebook:v1 {"name":"My project","sections":["Frontend"],"categories":["To-do"],"notes":[]} -->
# My project

## Frontend

<!-- notebook-note {"id":"note-1","section":"Frontend","type":"To-do","title":"Build the reader","star":false,"updatedAt":"2026-12-10T00:00:00Z","body":""} -->
### Build the reader

- [x] Choose the layout
- [ ] Add keyboard navigation
<!-- /notebook-note -->
```

The Markdown between each note's heading and closing marker is the note body. There is no encoded HTML body or separate notes database. The empty `body` fields in comment metadata are reserved; the Markdown is authoritative. Metadata preserves section membership, category (`type`), star state, stable IDs, and edit times. The top metadata comment lists sections and categories, including empty ones. Empty `section` and `type` strings represent project-level and uncategorized notes. Changing a note's visible `###` heading changes its title on the next reload. Older files without `categories` are upgraded using their existing note types; no extra categories are added.

For manual edits, keep metadata comments and note delimiters intact. Do not put `<!-- /notebook-note -->` on its own line inside a note. Add prose inside a note, not between notes. Unsupported versions, invalid metadata, and malformed notes produce an error instead of being overwritten. The editor supports headings, lists, tasks, quotes, links, code, and tables; editing a note can normalize its Markdown formatting. Raw HTML and remote images are excluded from the rendered editor.

## File safety

Rust performs reads and writes. Each save checks the current file's SHA-256 revision against the version that was opened or last saved. A detected external change blocks saving and keeps the app's edits in memory for export or retry. Changes from other editors are loaded through **↻**; there is no automatic file watcher yet.

Before replacing an existing document, the app saves its previous bytes to **`DOC.md.bak`**. A temporary file in the same folder is flushed and then used to replace the document. The backup contains the previous save, rather than a complete history. Keep `DOC.md` in version control for history. The app refuses a symlink or directory at the `DOC.md` path. Revision checks reduce accidental concurrent overwrites; they do not provide cross-process file locking.

## Development

Node.js 22+ is enough to preview the frontend:

```sh
npm ci
npm run dev
```

To run the native app locally, install the [Tauri platform prerequisites](https://v2.tauri.app/start/prerequisites/) and a stable Rust toolchain, then run `npm run tauri -- dev`.

```sh
npm test
npm run build
cargo test --manifest-path crates/notebook-storage/Cargo.toml --locked
npm run tauri -- build -- --locked
```

Frontend files are at the root. `src-tauri` contains the desktop shell and command bridge. `crates/notebook-storage` is a separate, testable Rust library for the Markdown protocol, backups, and conflict checks. Fonts and icons are bundled locally; the installed app needs no network service.

## Validation

Sixteen JavaScript tests passed, covering Markdown sanitization and conversion, task states, save ordering, retained edits after failure, native startup through a mocked bridge, isolation of note IDs across projects, collapsible navigation, user-created sections and categories, native titlebar command wiring, the sidebar's collapsed rail, theme preferences, and confirmed/canceled project, section, and category removal. The production frontend build and Rust formatting checks passed.

Rust storage tests and the native executable could not run locally because Microsoft C++ build tools (`link.exe`) are missing. They run in the Windows workflow. A local browser executable was also unavailable for visual screenshots. Native dialogs, installer execution, and actual WebView behavior still require the first Windows build to be checked.
