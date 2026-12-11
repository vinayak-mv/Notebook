use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{collections::HashSet, fs, io::Write, path::Path};

const PREFIX: &str = "<!-- project-notebook:v1 ";
const NOTE: &str = "<!-- notebook-note ";
const END: &str = "<!-- /notebook-note -->";

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Note {
    pub id: String,
    pub section: String,
    #[serde(rename = "type")]
    pub kind: String,
    pub title: String,
    pub star: bool,
    pub updated_at: String,
    #[serde(default)]
    pub body: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Document {
    pub name: String,
    pub sections: Vec<String>,
    #[serde(default)]
    pub categories: Vec<String>,
    #[serde(default)]
    pub notes: Vec<Note>,
}

fn json_comment<T: Serialize>(value: &T) -> Result<String, String> {
    // A title containing an HTML comment terminator must not terminate metadata.
    serde_json::to_string(value)
        .map(|s| {
            s.replace('<', "\\u003c")
                .replace('>', "\\u003e")
                .replace('-', "\\u002d")
        })
        .map_err(|e| e.to_string())
}

fn validate(doc: &Document) -> Result<(), String> {
    if doc.name.trim().is_empty() {
        return Err("Project name is required".into());
    }
    let mut categories = HashSet::new();
    for category in &doc.categories {
        if category.trim().is_empty() || !categories.insert(category) {
            return Err("Category names must be nonempty and unique".into());
        }
    }
    let mut sections = HashSet::new();
    for section in &doc.sections {
        if section.trim().is_empty() || !sections.insert(section) {
            return Err("Section names must be nonempty and unique".into());
        }
    }
    let mut ids = HashSet::new();
    for note in &doc.notes {
        if note.id.is_empty()
            || !ids.insert(&note.id)
            || (!note.section.is_empty() && !sections.contains(&note.section))
        {
            return Err("Invalid note ID or section".into());
        }
        if !note.kind.is_empty() && !categories.contains(&note.kind) {
            return Err("Unknown note category".into());
        }
        if note.body.lines().any(|line| line == END) {
            return Err(
                "The reserved notebook end marker cannot appear on its own line in a note".into(),
            );
        }
    }
    Ok(())
}

pub fn encode(doc: &Document) -> Result<String, String> {
    validate(doc)?;
    let metadata = Document {
        notes: vec![],
        ..doc.clone()
    };
    let mut out = format!(
        "{PREFIX}{} -->\n# {}\n",
        json_comment(&metadata)?,
        doc.name.replace(['\r', '\n'], " ")
    );
    for section in std::iter::once("").chain(doc.sections.iter().map(String::as_str)) {
        if !section.is_empty() {
            out.push_str(&format!("\n## {}\n", section.replace(['\r', '\n'], " ")));
        }
        for note in doc.notes.iter().filter(|n| n.section == section) {
            let metadata = Note {
                body: String::new(),
                ..note.clone()
            };
            out.push_str(&format!(
                "\n{NOTE}{} -->\n### {}\n\n{}\n{END}\n",
                json_comment(&metadata)?,
                note.title.replace(['\r', '\n'], " "),
                note.body
            ));
        }
    }
    Ok(out)
}

pub fn decode(text: &str, fallback_name: &str) -> Result<Document, String> {
    let normalized = text.trim_start_matches('\u{feff}').replace("\r\n", "\n");
    let text = normalized.as_str();
    if !text.starts_with(PREFIX) {
        if text.contains("<!-- project-notebook:") {
            return Err(
                "Unrecognized or damaged notebook header; DOC.md was left unchanged".into(),
            );
        }
        return Ok(Document {
            name: fallback_name.into(),
            sections: vec![],
            categories: vec![],
            notes: if text.is_empty() {
                vec![]
            } else {
                vec![Note {
                    id: "imported-document".into(),
                    section: String::new(),
                    kind: String::new(),
                    title: "Imported DOC.md".into(),
                    star: false,
                    updated_at: String::new(),
                    body: text.into(),
                }]
            },
        });
    }
    let mut lines = text.split('\n');
    let header = lines.next().ok_or("Missing header")?;
    let raw = header
        .strip_prefix(PREFIX)
        .and_then(|s| s.strip_suffix(" -->"))
        .ok_or("Invalid notebook header")?;
    let mut doc: Document =
        serde_json::from_str(raw).map_err(|e| format!("Invalid project metadata: {e}"))?;
    doc.notes.clear();
    let mut lines = lines.peekable();
    while let Some(line) = lines.next() {
        if let Some(raw) = line.strip_prefix(NOTE) {
            let raw = raw.strip_suffix(" -->").ok_or("Invalid note metadata")?;
            let mut note: Note =
                serde_json::from_str(raw).map_err(|e| format!("Invalid note metadata: {e}"))?;
            let heading = lines
                .next()
                .and_then(|s| s.strip_prefix("### "))
                .ok_or("Missing note heading")?;
            note.title = heading.into();
            if lines.next() != Some("") {
                return Err("Missing blank line before note body".into());
            }
            let mut body = Vec::new();
            let mut closed = false;
            for line in lines.by_ref() {
                if line == END {
                    closed = true;
                    break;
                }
                body.push(line);
            }
            if !closed {
                return Err("Unclosed note; DOC.md was left unchanged".into());
            }
            note.body = body.join("\n");
            doc.notes.push(note);
        } else if !(line.is_empty() || line.starts_with("# ") || line.starts_with("## ")) {
            return Err("Text found outside a note. Move it inside a note before saving".into());
        }
    }
    // Old files stored category names only on notes. Preserve those names on upgrade.
    for note in &doc.notes {
        if !note.kind.is_empty() && !doc.categories.contains(&note.kind) {
            doc.categories.push(note.kind.clone());
        }
    }
    validate(&doc)?;
    Ok(doc)
}

pub fn revision(bytes: Option<&[u8]>) -> String {
    bytes
        .map(|b| format!("{:x}", Sha256::digest(b)))
        .unwrap_or_else(|| "missing".into())
}

pub fn read_file(path: &Path) -> Result<Option<Vec<u8>>, String> {
    match fs::symlink_metadata(path) {
        Ok(m) if m.file_type().is_symlink() || !m.is_file() => {
            return Err("DOC.md must be a regular file, not a symlink or directory".into())
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(e) => return Err(e.to_string()),
        _ => {}
    }
    fs::read(path).map(Some).map_err(|e| e.to_string())
}

pub fn atomic_write(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let parent = path.parent().ok_or("Missing parent folder")?;
    let mut tmp = tempfile::NamedTempFile::new_in(parent).map_err(|e| e.to_string())?;
    tmp.write_all(bytes).map_err(|e| e.to_string())?;
    tmp.as_file().sync_all().map_err(|e| e.to_string())?;
    tmp.persist(path).map_err(|e| e.to_string())?;
    Ok(())
}

pub fn save_file(path: &Path, expected: &str, doc: &Document) -> Result<String, String> {
    let content = encode(doc)?;
    let current = read_file(path)?;
    if revision(current.as_deref()) != expected {
        return Err("DOC.md changed outside the app. Your edits are still in memory. Export them, then reload the file".into());
    }
    if let Some(ref bytes) = current {
        let backup = path.with_file_name("DOC.md.bak");
        if backup.exists()
            && fs::symlink_metadata(&backup)
                .map_err(|e| e.to_string())?
                .file_type()
                .is_symlink()
        {
            return Err("Backup path is a symlink; refusing to write".into());
        }
        atomic_write(&backup, bytes)?;
    }
    // Recheck after writing the backup, before replacing the document.
    if revision(read_file(path)?.as_deref()) != expected {
        return Err("DOC.md changed while saving. Reload before trying again".into());
    }
    atomic_write(path, content.as_bytes())?;
    Ok(revision(Some(content.as_bytes())))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn documented_example_is_a_valid_project() {
        let document = decode(include_str!("../../../examples/DOC.md"), "Example").unwrap();
        assert_eq!(document.sections.len(), 3);
        assert_eq!(document.notes.len(), 3);
        assert_eq!(
            decode(&encode(&document).unwrap(), "Example").unwrap(),
            document
        );
    }
    fn doc() -> Document {
        Document {
            name: "My project --> 🦀".into(),
            sections: vec!["Frontend".into(), "Backend".into()],
            categories: vec!["To-do".into()],
            notes: vec![Note {
                id: "note-1".into(),
                section: "Frontend".into(),
                kind: "To-do".into(),
                title: "Build → UI".into(),
                star: true,
                updated_at: "2026-12-10T00:00:00Z".into(),
                body: "- [x] Done\n- [ ] Next\n\n```rust\nfn main() {}\n```\n".into(),
            }],
        }
    }
    #[test]
    fn round_trip_unicode_markdown_and_metadata() {
        let d = doc();
        assert_eq!(decode(&encode(&d).unwrap(), "ignored").unwrap(), d);
    }
    #[test]
    fn import_plain_markdown_without_losing_content() {
        let text = "# Existing\n\nAn important note.\n";
        let d = decode(text, "Project").unwrap();
        assert_eq!(d.notes[0].body, text);
        assert!(d.sections.is_empty());
        assert!(d.categories.is_empty());
        assert!(d.notes[0].section.is_empty());
        assert!(d.notes[0].kind.is_empty());
        assert_eq!(decode(&encode(&d).unwrap(), "Project").unwrap(), d);
    }
    #[test]
    fn new_projects_have_no_predefined_organization() {
        let d = decode("", "New project").unwrap();
        assert!(d.sections.is_empty());
        assert!(d.categories.is_empty());
        assert!(d.notes.is_empty());
        assert_eq!(decode(&encode(&d).unwrap(), "New project").unwrap(), d);
    }
    #[test]
    fn custom_categories_and_uncategorized_notes_round_trip() {
        let mut d = doc();
        d.categories = vec!["Research & design".into()];
        d.notes[0].kind = "Research & design".into();
        assert_eq!(decode(&encode(&d).unwrap(), "P").unwrap(), d);
        d.notes[0].kind = String::new();
        d.notes[0].section = String::new();
        d.sections.clear();
        assert_eq!(decode(&encode(&d).unwrap(), "P").unwrap(), d);
    }
    #[test]
    fn reject_malformed_or_future_versions() {
        assert!(decode("<!-- project-notebook:v2 {} -->", "P").is_err());
        assert!(decode(&encode(&doc()).unwrap().replace(END, ""), "P").is_err());
    }
    #[test]
    fn reject_unowned_text_and_duplicate_ids() {
        let d = doc();
        assert!(decode(&(encode(&d).unwrap() + "stray text"), "P").is_err());
        let mut d = d;
        d.notes.push(d.notes[0].clone());
        assert!(encode(&d).is_err());
    }
    #[test]
    fn accepts_crlf_and_manual_body_edits() {
        let encoded = encode(&doc())
            .unwrap()
            .replace("Next", "Changed manually")
            .replace('\n', "\r\n");
        assert!(decode(&encoded, "P").unwrap().notes[0]
            .body
            .contains("Changed manually"));
    }
    #[test]
    fn save_backs_up_and_detects_external_edits() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("DOC.md");
        fs::write(&path, "original").unwrap();
        let rev = revision(Some(b"original"));
        let next = save_file(&path, &rev, &doc()).unwrap();
        assert_eq!(
            fs::read_to_string(dir.path().join("DOC.md.bak")).unwrap(),
            "original"
        );
        fs::write(&path, "external edit").unwrap();
        assert!(save_file(&path, &next, &doc()).is_err());
        assert_eq!(fs::read_to_string(path).unwrap(), "external edit");
    }
    #[test]
    fn missing_file_is_only_created_when_saved() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("DOC.md");
        assert!(read_file(&path).unwrap().is_none());
        save_file(&path, "missing", &doc()).unwrap();
        assert_eq!(
            decode(&fs::read_to_string(path).unwrap(), "P").unwrap(),
            doc()
        );
    }
}
