# DBMS Universe

An offline-first, interactive learning platform for Database Management Systems, built from the reference material supplied in Google Drive.

DBMS Universe combines a connected curriculum atlas, concise lesson routes, a browser-native SQL workspace, virtual lab prototypes, practice questions, and progressive project workspaces. The current repository is a working foundation—not a claim that every lesson, lab, or question in the research blueprint is finished.

## What is included

- **14 curriculum modules** with all **79 lessons enumerated in the supplied blueprint**. The blueprint's prose says 76; the discrepancy is documented rather than silently changing the source list.
- **Interactive curriculum atlas** with search, track filters, prerequisite context, and lesson navigation.
- **SQL playground** using SQLite WASM in a dedicated Web Worker, with a five-second execution guard, eight versioned practice datasets, schema inspection, result grids, reset, and query history.
- **20 laboratory routes**. FD closure, B+ tree, schedule analysis, and architecture tracing are interactive prototypes; the remaining routes preserve their lab blueprints for later implementation.
- **Practice center** with a starter question bank, solutions, misconception notes, and local attempt tracking.
- **10 project workspaces** with locally saved milestone checklists.
- **Learning dashboard, notes, glossary, and architecture explorer**.
- **Light, dark, and sepia themes**, responsive layouts, keyboard-friendly controls, and reduced-motion support.

The SQL engine and learning state are local to the browser. There is no required backend, account, or cloud sync in this foundation.

## Quick start

Requirements: Node.js 22.23.4+ and npm 10+.

```bash
npm ci
npm run dev
```

Open `http://localhost:4321`. The dev server binds to `0.0.0.0` and permits preview hosts.

For a production build:

```bash
npm run build
npm run preview
```

## Verification

```bash
npm run check          # Astro and TypeScript diagnostics
npm run build          # Static site build
npm run test:unit      # Engine and property tests
npm run test:sql-corpus # Execute all seed files and starter queries
npm run test:e2e       # Playwright smoke tests (install browsers first)
```

To install the browser used by the smoke tests:

```bash
npx playwright install chromium
```

The SQL corpus currently executes all eight seed files and their starter queries, plus constraint checks for AtlasMart and RailGrid. Engine tests include randomized B+ tree invariants and schedule analysis examples.

## Project structure

```text
src/
  components/       Astro and React interface components
  data/             Typed curriculum, labs, projects, questions, and datasets
  engines/          DOM-free TypeScript lab engines
  layouts/          Shared document and navigation layout
  pages/            Static Astro routes
  styles/           Design tokens and component styles
public/
  datasets/         Versioned SQL seed files
  sql/              SQLite WASM browser assets and worker
tests/
  unit/             Vitest engine suites
  sql-corpus/       SQL seed and constraint tests
  e2e/              Playwright smoke tests
docs/
  reference/        Original supplied Drive documents
  ARCHITECTURE.md   Implementation notes and boundaries
  DEVELOPMENT.md    Workflow and commit conventions
scripts/            Reproducible reference-data generators
```

## Reference data

The original Markdown documents are preserved in [`docs/reference`](docs/reference/README.md). They are source material, not runtime assets. Two development-time generators document how the typed curriculum and SQL seed files were derived:

```bash
python3 scripts/generate_curriculum.py
python3 scripts/extract_datasets.py
```

The generated TypeScript and SQL files are committed so normal development does not require Python or network access.

## Development and releases

See [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) for the branch, commit, testing, and pull-request workflow. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the current implementation boundaries and planned upgrades.

## License and attribution

Application source is available under the MIT license in [`LICENSE`](LICENSE). Reference documents and third-party assets retain their original terms; see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Do not reuse external textbook or media content without reviewing its license.
