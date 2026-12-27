# DBMS Universe

An offline-first, interactive learning platform for Database Management Systems, built from the reference material supplied in Google Drive.

DBMS Universe combines a connected curriculum atlas, authored lesson guides, a browser-native SQL workspace with SQLite, PGlite, and DuckDB, deterministic teaching labs, practice questions, and progressive project workspaces. Teaching models are explicitly labeled; they are not claims of production database-engine parity.

## What is included

- **14 curriculum modules** with all **79 lessons enumerated in the supplied blueprint** and authored guides. The blueprint's prose says 76; the discrepancy is documented rather than silently changing the source list. Seven Module 07 interactive pilot records retain precedence.
- **14 illustrated chapter books**, numbered visual lesson figures, formal lenses, and read-only worked SQL examples for every lesson. Geist/Geist Mono and the adopted shadcn New York primitives are hosted locally.
- **Interactive curriculum atlas** with search, track filters, prerequisite context, and lesson navigation.
- **SQL playground** with SQLite WASM in a dedicated Web Worker and a five-second execution guard, plus PGlite PostgreSQL and DuckDB-Wasm choices. It includes eight versioned practice datasets, schema inspection, real execution plans, result grids, reset, and query history.
- **20 interactive laboratory routes** combining deterministic FD, B+ tree, schedule, architecture, storage, concurrency, recovery, and distributed-systems teaching models with browser-native engine experiments.
- **Practice center** with **131 questions**, guide-specific deep links, combined filters, MCQ feedback, solutions, misconception notes, and local attempt tracking.
- **10 project workspaces** with locally saved milestone checklists.
- **Learning dashboard, notes, glossary, and architecture explorer**.
- **Original cinematic Canvas scenes** with manual playback, static alternatives, and reduced-motion support.
- **Light, dark, and sepia themes**, responsive layouts, and keyboard-friendly controls.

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
npm run test:sql-corpus # Execute seed files, starter queries, and linked question SQL
npm run test:e2e       # Playwright interaction and Axe accessibility tests
```

To install the browser used by the smoke tests:

```bash
npx playwright install chromium
```

The SQL corpus executes all eight seed files and their starter queries, every SQLite-linked question reference query, and constraint checks for AtlasMart and RailGrid. Engine tests include randomized B+ tree invariants and schedule analysis examples. The browser suite covers guide/lab/practice interactions, responsive layouts, keyboard focus, and Axe WCAG checks.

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
