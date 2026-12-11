#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use notebook_storage::{atomic_write, decode, read_file, revision, save_file, Document};
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, fs, path::PathBuf, sync::Mutex};
use tauri::{Manager, State};

#[derive(Default)]
struct Workspace {
    folders: HashMap<String, PathBuf>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct OpenedProject {
    id: String,
    path: String,
    revision: String,
    document: Document,
}

#[derive(Serialize, Deserialize, Default)]
struct Registry {
    folders: Vec<PathBuf>,
}

#[derive(Serialize, Deserialize, Default)]
struct Settings {
    theme: Option<String>,
}

fn settings_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    Ok(registry_path(app)?.with_file_name("settings.json"))
}

#[tauri::command]
fn load_settings(app: tauri::AppHandle) -> Result<Settings, String> {
    match fs::read(settings_path(&app)?) {
        Ok(bytes) => serde_json::from_slice(&bytes).map_err(|e| e.to_string()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(Settings::default()),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn save_theme(theme: String, app: tauri::AppHandle) -> Result<(), String> {
    if !["light", "dark"].contains(&theme.as_str()) {
        return Err("Unknown appearance preference".into());
    }
    let settings = Settings { theme: Some(theme) };
    atomic_write(
        &settings_path(&app)?,
        &serde_json::to_vec_pretty(&settings).map_err(|e| e.to_string())?,
    )
}

#[derive(Serialize)]
struct Startup {
    projects: Vec<OpenedProject>,
    errors: Vec<String>,
}

fn open_folder(folder: PathBuf, state: &mut Workspace) -> Result<OpenedProject, String> {
    let folder = folder.canonicalize().map_err(|e| e.to_string())?;
    if !folder.is_dir() {
        return Err("Choose a project directory".into());
    }
    let file = folder.join("DOC.md");
    let bytes = read_file(&file)?;
    let text = std::str::from_utf8(bytes.as_deref().unwrap_or_default())
        .map_err(|_| "DOC.md must be UTF-8 text")?;
    let name = folder.file_name().unwrap_or_default().to_string_lossy();
    let document = decode(text, &name)?;
    let id = revision(Some(folder.to_string_lossy().as_bytes()));
    state.folders.insert(id.clone(), folder.clone());
    Ok(OpenedProject {
        id,
        path: file.to_string_lossy().into(),
        revision: revision(bytes.as_deref()),
        document,
    })
}

fn registry_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("workspace.json"))
}

#[tauri::command]
fn load_workspace(
    app: tauri::AppHandle,
    state: State<Mutex<Workspace>>,
) -> Result<Startup, String> {
    let path = registry_path(&app)?;
    let registry: Registry = match fs::read(&path) {
        Ok(bytes) => serde_json::from_slice(&bytes)
            .map_err(|e| format!("Cannot read workspace registry: {e}"))?,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Registry::default(),
        Err(e) => return Err(e.to_string()),
    };
    let mut state = state.lock().map_err(|e| e.to_string())?;
    let mut result = Startup {
        projects: vec![],
        errors: vec![],
    };
    for folder in registry.folders {
        match open_folder(folder.clone(), &mut state) {
            Ok(project) => result.projects.push(project),
            Err(e) => result.errors.push(format!("{}: {e}", folder.display())),
        }
    }
    Ok(result)
}

#[tauri::command]
fn open_project(
    folder: String,
    app: tauri::AppHandle,
    state: State<Mutex<Workspace>>,
) -> Result<OpenedProject, String> {
    let mut state = state.lock().map_err(|e| e.to_string())?;
    let opened = open_folder(PathBuf::from(folder), &mut state)?;
    let path = registry_path(&app)?;
    // Preserve unavailable projects so a disconnected drive is not forgotten.
    let mut registry: Registry = match fs::read(&path) {
        Ok(bytes) => serde_json::from_slice(&bytes).map_err(|e| e.to_string())?,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Registry::default(),
        Err(e) => return Err(e.to_string()),
    };
    for folder in state.folders.values() {
        if !registry.folders.contains(folder) {
            registry.folders.push(folder.clone());
        }
    }
    atomic_write(
        &path,
        &serde_json::to_vec_pretty(&registry).map_err(|e| e.to_string())?,
    )?;
    Ok(opened)
}

#[tauri::command]
fn forget_project(
    id: String,
    app: tauri::AppHandle,
    state: State<Mutex<Workspace>>,
) -> Result<(), String> {
    let mut state = state.lock().map_err(|e| e.to_string())?;
    let folder = state.folders.get(&id).ok_or("Unknown project")?.clone();
    let path = registry_path(&app)?;
    let mut registry: Registry = match fs::read(&path) {
        Ok(bytes) => serde_json::from_slice(&bytes).map_err(|e| e.to_string())?,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Registry::default(),
        Err(e) => return Err(e.to_string()),
    };
    registry.folders.retain(|saved| saved != &folder);
    atomic_write(
        &path,
        &serde_json::to_vec_pretty(&registry).map_err(|e| e.to_string())?,
    )?;
    // Only forget the registered folder. Never delete project files or DOC.md.
    state.folders.remove(&id);
    Ok(())
}

#[tauri::command]
fn save_project(
    id: String,
    expected_revision: String,
    document: Document,
    state: State<Mutex<Workspace>>,
) -> Result<String, String> {
    let state = state.lock().map_err(|e| e.to_string())?;
    let folder = state
        .folders
        .get(&id)
        .ok_or("Project must be opened before saving")?;
    save_file(&folder.join("DOC.md"), &expected_revision, &document)
}

#[tauri::command]
fn reload_project(id: String, state: State<Mutex<Workspace>>) -> Result<OpenedProject, String> {
    let mut state = state.lock().map_err(|e| e.to_string())?;
    let folder = state.folders.get(&id).ok_or("Unknown project")?.clone();
    open_folder(folder, &mut state)
}

#[tauri::command]
fn export_text(path: String, content: String) -> Result<(), String> {
    let path = PathBuf::from(path);
    atomic_write(&path, content.as_bytes())
}

#[tauri::command]
fn export_document(path: String, document: Document) -> Result<(), String> {
    let content = notebook_storage::encode(&document)?;
    atomic_write(&PathBuf::from(path), content.as_bytes())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(Mutex::new(Workspace::default()))
        .invoke_handler(tauri::generate_handler![
            load_workspace,
            load_settings,
            save_theme,
            open_project,
            forget_project,
            save_project,
            reload_project,
            export_text,
            export_document
        ])
        .run(tauri::generate_context!())
        .expect("Unable to start Project Notebook");
}
