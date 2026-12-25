# DBMS Universe architecture

## Current implementation

The application is a static Astro site with React islands for interaction. Astro renders the reading routes and navigation; React is used only where browser state or interaction is needed.

### SQL execution

`src/components/SqlPlayground.tsx` loads a seed file from `public/datasets` and sends it to `public/sql/sql.worker.js`. The worker initializes SQLite through `sql.js` WASM and executes queries off the main thread. `src/lib/sqlWorker.ts` provides request IDs, response handling, disposal, and a five-second timeout.

The current workspace is intentionally in-memory. It does not provide OPFS persistence, PGlite, DuckDB-Wasm, or cross-tab locking. Those remain later-phase options from the blueprint. A timeout disposes the worker; the next query reloads the seed before retrying.

### Curriculum and content

`scripts/generate_curriculum.py` reads the supplied master blueprint and generates `src/data/curriculum.ts`. The generated file is committed. The source contains 14 modules and 79 enumerated lessons even though its introductory prose says 76.

`src/data/lessonContent.ts` contains detailed reference-backed examples for selected lessons. Other routes are explicitly labeled `CURRICULUM PREVIEW`; they are entry points, not representations of completed long-form lessons.

### Lab engines

The engines in `src/engines` are pure TypeScript and do not access the DOM:

- `normalization/fdEngine.ts`: attribute closure and candidate-key enumeration.
- `storage/bplustree.ts`: a deterministic teaching B+ tree with linked leaves.
- `concurrency/scheduleAnalyzer.ts`: conflict pairs, precedence edges, cycles, and topological serial orders.

The B+ tree is a teaching model, not a production storage engine. It ignores duplicate keys and does not implement production page metadata or concurrent access.

### Local state

Lesson completion, question attempts, project milestones, and notes use browser `localStorage`. The dashboard can export a JSON backup; notes can be exported as Markdown. No user data is sent to a server.

### Routes

The static build includes the homepage, atlas, 79 lesson routes, playground, 20 lab routes, practice center, 10 project routes, dashboard, glossary, notes, architecture explorer, and reference archive.

## Planned upgrades from the blueprint

- Replace or supplement localStorage with an IndexedDB/Dexie adapter for larger learning state.
- Add official SQLite OPFS persistence, lazy PGlite and DuckDB-Wasm engines, and a persistent service worker/PWA cache.
- Implement the remaining lab engines and full authored lesson corpus.
- Expand the question bank and add SQL corpus extraction across MDX and question JSON.
- Add cross-browser accessibility and offline tests, then deploy the static output to a static host.

These are roadmap items, not features claimed by the current foundation.
