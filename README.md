<p align="center">
  <img src="src-tauri/icons/icon.png" width="72" height="72" alt="Project Notebook logo">
</p>

<h1 align="center">Project Notebook</h1>

<p align="center">
  Notes that belong to your projects. Saved right beside your code.
</p>

<p align="center">
  <strong>Windows</strong> &nbsp;·&nbsp; Rust + Tauri &nbsp;·&nbsp; Local Markdown &nbsp;·&nbsp; Dark & light themes
</p>

<p align="center">
  <a href="https://github.com/vinayak-mv/DocuMe/actions/workflows/build.yml"><strong>Get a Windows build ↗</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/vinayak-mv/DocuMe/issues">Report an issue</a>
</p>

![Project Notebook in light mode, ready to open a project folder](screenshots/light.png)

<details>
<summary><strong>See the dark theme</strong></summary>

![Project Notebook in dark mode, showing the project sidebar and notes workspace](screenshots/dark.png)

</details>

---

## Keep the context with the project

- **One workspace, multiple projects.** Open project folders and keep their notes together, with sections and categories you choose.
- **Write without friction.** Capture decisions, problems, code snippets, and tasks in a rich text editor. Changes save automatically.
- **Find what matters.** Search across opened projects with **Ctrl + K**, star important notes, and press **N** outside an input to start a note.
- **Keep your files close.** Every project saves to a readable `DOC.md` in its own folder, ready for your editor and version control.
- **Protect your work.** Backups, external-change checks, and recovery exports help preserve your edits when a save fails.
- **Make room to focus.** Collapse the sidebar and switch between light and dark themes. Your appearance preference is remembered.

No account or network service is needed to use the desktop app. Fonts and icons are bundled locally.

## Get started

1. Open [Build desktop app](https://github.com/vinayak-mv/DocuMe/actions) in GitHub Actions and select a successful Windows build.
2. Under **Artifacts**, download **Project-Notebook-Windows-x64** for the installer, or **Project-Notebook-Windows-x64-Portable** for the standalone executable. Extract the download, then run `*-setup.exe` or `project-notebook.exe`.
3. Open Project Notebook and click **+** beside **Your projects** to choose a folder. The app opens its `DOC.md`, or creates one if it does not exist.
4. Click **New note** and start writing. Add sections and categories as your project grows.

GitHub requires you to sign in to download workflow artifacts. Builds are retained for 30 days; a repository maintainer can start a new build with **Run workflow**. The workflow creates artifacts rather than publishing releases.

Windows requires WebView2. The installer can set up the runtime if it is missing; the portable executable uses the runtime already installed on your system. Builds are unsigned.

## Your notes, in your folders

Each project has its own **`DOC.md`**. Notes stay with the project when you move it, back it up, or commit it to Git. The desktop app stores remembered project paths and appearance settings separately in the OS application-data folder.

Already have a `DOC.md`? Ordinary Markdown opens as an **Imported DOC.md** note. Opening it leaves the file untouched; your first edit converts it to the notebook format and backs up the original.

Use **↻** in the top bar to reload changes made in another editor. The note menu exports an individual note as Markdown. Removing a project from the workspace leaves its folder, notes, and backups on disk.

<details>
<summary><strong>How saving and recovery work</strong></summary>

Edits autosave after a brief pause. Closing the window waits for pending writes. If a save fails, the app stays open and offers retry and **Export unsaved notes**, which writes a separate recovery Markdown file for each affected project without discarding pending edits.

Before replacing an existing document, the app saves its previous bytes to `DOC.md.bak`. A temporary file in the same folder is flushed and then used to replace the document. The backup holds the previous save; use version control for a longer history.

Each save checks the file's SHA-256 revision against the version opened or last saved. An external change blocks saving and keeps your edits in memory for recovery. These checks do not provide cross-process file locking. There is no automatic file watcher; use **↻** to load external changes. Reloading asks before discarding unsaved edits.

The app refuses a symlink or directory at the `DOC.md` path. Unsupported document versions, invalid metadata, and malformed notes produce an error instead of being overwritten.

Remembered paths live in `workspace.json`. Appearance settings live beside it in `settings.json`; on Windows, this is `%APPDATA%\dev.projectnotebook.desktop\`. These settings do not travel with the portable executable. Browser preview mode uses sample data and browser storage and cannot open project folders.

</details>

<details>
<summary><strong>Editing DOC.md by hand</strong></summary>

See [examples/DOC.md](examples/DOC.md) for a complete document. The format is UTF-8 Markdown with versioned JSON metadata inside HTML comments:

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

The Markdown under each note's `###` heading is its body. Changing that heading changes the title on reload. Metadata preserves IDs, section membership, category (`type`), star state, and edit times. Empty `section` and `type` strings mean project-level and uncategorized notes. The top comment also preserves empty sections and categories; the empty `body` fields are reserved, and the Markdown is authoritative.

Keep metadata comments and note delimiters intact. Write prose inside notes, and avoid putting `<!-- /notebook-note -->` on its own line within a note body. Older documents without `categories` use their existing note types when upgraded.

The editor supports headings, lists, tasks, quotes, links, code, and tables. Editing may normalize Markdown formatting. Raw HTML and remote images are excluded from the rendered editor.

</details>

<details>
<summary><strong>Build it yourself</strong></summary>

Use Node.js 22+, a stable Rust toolchain, and the Windows C++ Build Tools. Install the [Tauri platform prerequisites](https://v2.tauri.app/start/prerequisites/) before running the native app.

```sh
git clone https://github.com/vinayak-mv/DocuMe.git
cd DocuMe
npm ci
npm run tauri -- dev
```

To preview just the frontend, run `npm run dev`. The browser preview uses sample data rather than local project folders.

Run the checks and create a desktop build:

```sh
npm test
npm run build
cargo test --manifest-path crates/notebook-storage/Cargo.toml --locked
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo fmt --manifest-path crates/notebook-storage/Cargo.toml --check
npm run tauri -- build -- --locked
```

Frontend files live at the repository root. `src-tauri` contains the desktop shell and command bridge. `crates/notebook-storage` contains the Markdown protocol, backups, and conflict checks.

The **Build desktop app** workflow runs JavaScript tests, Rust storage tests, formatting checks, and a Windows release build on pushes to `main` or `master`, version tags matching `v*`, pull requests, and manual runs. No repository secrets are required.

</details>

## Contributing

Found a bug or have an idea? [Open an issue](https://github.com/vinayak-mv/DocuMe/issues). Fixes and improvements are welcome through pull requests.

---

<p align="center">
  Built for the notes that make the next commit easier.
</p>
