<!-- project-notebook:v1 {"name":"Documentation reader","sections":["Overview","Frontend","Backend"],"categories":["Common","To-do","Decision"],"notes":[]} -->
# Documentation reader

## Overview

<!-- notebook-note {"id":"project-goal","section":"Overview","type":"Common","title":"What we are building","star":true,"updatedAt":"2026-12-10T00:00:00Z","body":""} -->
### What we are building

A quiet reading workspace for technical documentation.

- Keep navigation predictable.
- Make code examples easy to read.
- Let project notes live alongside the source code.
<!-- /notebook-note -->

## Frontend

<!-- notebook-note {"id":"reading-layout","section":"Frontend","type":"To-do","title":"Build the reading view","star":false,"updatedAt":"2026-12-10T00:00:00Z","body":""} -->
### Build the reading view

- [x] Choose the three-column layout
- [ ] Add keyboard navigation
- [ ] Check long code blocks at narrower widths

Use a comfortable reading width and allow code blocks to scroll horizontally.
<!-- /notebook-note -->

## Backend

<!-- notebook-note {"id":"storage-decision","section":"Backend","type":"Decision","title":"Keep project notes in DOC.md","star":false,"updatedAt":"2026-12-10T00:00:00Z","body":""} -->
### Keep project notes in DOC.md

Store notes as Markdown in the project's own folder, with small metadata comments for the app.

```text
my-project/
  src/
  DOC.md
```

Save atomically, keep the previous version as a backup, and stop if the file changed outside the app.
<!-- /notebook-note -->
