# DBMS Universe architecture

## Current implementation

The application is a static Astro site with React islands for interaction. Astro renders the reading routes and navigation; React is used only where browser state or interaction is needed.

### Responsive reading and workspace layout

The shared header groups search, reading, and theme controls and switches to an unclipped two-row navigation on narrow screens. Lesson grid areas keep the article first in mobile reading order while retaining the sidebar and toolkit on wider screens. Mobile page-section spacing, lab playback controls, telemetry, and practice controls use explicit wrapping or grid layouts to reduce crowding. These are presentation changes only; they do not alter learner state or engine behavior.

### Cinematic learning scenes

`src/components/cinematic` contains original DBMS teaching scenes rather than copied reference media. The homepage query atlas covers architecture, indexing, SQL execution, normalization, transactions, and distributed systems; six relevant lesson routes receive compact chapter plates through `getChapterScene`.

`CinematicPlate.tsx` owns reversible step selection, optional playback, scroll-linked emphasis, and explicit static controls. `renderScene.ts` draws original Canvas 2D diagrams with a text alternative; the static layout remains available before hydration and when reduced motion is requested. All explanations remain in the rendered output. `src/styles/cinematic.css` supplies the sticky desktop stage, stacked mobile layout, keyboard focus styles, and `prefers-reduced-motion` fallback. No video decoding, WebGL, learner storage, or SQL engine behavior is required by this layer.

### Chapter books and lesson study aids

`src/pages/learn/[module]/index.astro` renders fourteen chapter books using `src/data/chapterStories.ts` and the original vector covers in `public/images/chapters`. Every lesson route includes a numbered `LessonFigure` and a read-only `LessonStudyAid`; Module 07 keeps its original pilot example, visual, and quiz renderer. `src/data/lessonStudyAids.ts` supplies formal lenses and SQLite-compatible examples for all 79 lessons, and `tests/sql-corpus/lesson-study-aids.test.ts` executes every example against its declared seed dataset.

### Workspace style compatibility

`src/styles/design-system.css` owns the Geist/Tailwind editorial tokens and chapter presentation. `src/styles/workspace.css` isolates the specialized SQL, laboratory, practice, project, notes, dashboard, and search rules in a low-priority cascade layer and translates their legacy variable names to the current tokens. This preserves the interactive workspace layouts without restoring the old global theme.

### SQL execution

`src/components/SqlPlayground.tsx` loads a seed file from `public/datasets` and sends it to the selected engine’s dedicated worker. SQLite uses `public/sql/sql.worker.js` and `sql.js` WASM; lazy PGlite and DuckDB-Wasm workers provide native query and plan execution. `src/lib/sqlWorker.ts` and `src/lib/sqlEngine.ts` provide request IDs, response handling, disposal, and timeout guards.

The default workspace is resettable and in-memory, with opt-in durable sessions isolated by engine, dataset, and scale. SQLite restores an OPFS image, saves after mutating statements, keeps a previous-image fallback, and uses Web Locks for individual file operations where available. PGlite uses its IndexedDB-backed `idb://` data directory with explicit flushing. DuckDB opens an `opfs://` database and flushes its database/WAL files after execution. Reset deletes only the selected saved session. If durable storage is unavailable or fails, the worker reports the problem and keeps a usable in-memory teaching session. A timeout disposes the worker; the next query reloads with the same persistence options before retrying. Separate tabs remain last-writer-wins rather than a multi-connection transaction protocol.

### Offline PWA

`public/sw.js` is a same-origin service worker with network-first navigation, cached navigation fallback, and cache-first static/WASM/dataset assets. `scripts/generate-precache-manifest.mjs` runs after every Astro build, hashes the output, writes `dist/precache-manifest.json`, and substitutes the version into the service-worker cache name. The manifest covers the static curriculum, labs, datasets, fonts, icons, and lazy engine assets. HTML is stored once at its canonical directory URL; direct `index.html` navigations normalize to that entry instead of precaching a duplicate response. Large engine WASM/data assets remain included deliberately so PGlite and DuckDB also work offline. `public/manifest.webmanifest` and the original icons provide installable PWA metadata. No global COOP/COEP headers are added.

### Curriculum and content

`scripts/generate_curriculum.py` reads the supplied master blueprint and generates `src/data/curriculum.ts`. The generated file is committed. The source contains 14 modules and 79 enumerated lessons even though its introductory prose says 76.

`src/data/guides` contains authored guides for all 79 lessons, including comparisons, worked problems, mathematical foundations, labs, and official references where applicable. `src/data/module07Content.ts` preserves seven interactive Module 07 pilot records and takes precedence on those routes. `src/data/lessonContent.ts` adapts the selected guide or pilot for the shared lesson route; the curriculum-preview branch remains only as a defensive fallback for future missing content.

### Lab engines

The engines in `src/engines` are pure TypeScript and do not access the DOM:

- `normalization/fdEngine.ts`: attribute closure and candidate-key enumeration.
- `storage/bplustree.ts`: a deterministic teaching B+ tree with linked leaves.
- `concurrency/scheduleAnalyzer.ts`: conflict pairs, precedence edges, cycles, and topological serial orders. The serializability laboratory steps through schedule prefixes and exports the resulting analysis.
- `concurrency/viewRecovery.ts`: committed-schedule view equivalence using read-from and final-write relations, including blind writes, plus recoverable/ACA/strict violation analysis. The teaching interface caps permutation analysis at eight transactions and labels incomplete or unsupported schedules.
- `concurrency/lockManager.ts`: shared/exclusive lock queues, waiter-to-holder wait-for edges, general cycle detection, commit/abort release, and victim retry modeling.
- `recovery/aries.ts`: deterministic ARIES-style analysis, redo, undo, CLRs, page LSNs, and resumable crash injection during redo or undo.
- `distributed/sharding.ts`, `distributed/replication.ts`, and `distributed/consensus.ts`: consistent-hash assignment/movement, replication freshness, and a single-election Raft teaching trace. These are not production consensus or replication engines.
- `labs/teachingLabs.ts`: deterministic hash, cost, storage, quorum, resharding, and partition models used by the additional lab interfaces.

The B+ tree and other lab engines are teaching models, not production storage or concurrency engines. The B+ tree ignores duplicate keys and does not implement production page metadata or concurrent access.

### Local state

Lesson completion, question attempts, project milestones, and notes use browser `localStorage`; FSRS review cards also use an IndexedDB/Dexie-compatible adapter with a local fallback. The adapter preserves existing database versions and key paths. The dashboard can export a JSON backup; notes can be exported as Markdown. Optional SQLite/DuckDB database files use OPFS and PGlite database files use IndexedDB separately from learner state. No user data is sent to a server. Individual SQLite OPFS operations may be Web-Locked, but simultaneous tabs are last-writer-wins and do not provide a multi-connection transaction protocol.

### Routes

The static build includes the homepage, atlas, 79 lesson routes, playground, 20 lab routes, practice center, 10 project routes, dashboard, glossary, notes, architecture explorer, and reference archive.

## Remaining verification and roadmap items

- Run `npm run test:cross-browser` in CI after installing Chromium, Firefox, and WebKit. The current sandbox verified Chromium only because the Firefox/WebKit download hosts were unreachable.
- Replace or supplement selected teaching lab models with production-grade engines where required. The Raft, lock, MVCC, storage, and recovery interfaces are deliberately labeled as teaching models.
- Expand SQL corpus extraction across MDX and additional question formats; SQLite-linked question reference queries are already executed by `tests/sql-corpus`.
- Deploy the validated static output to a static host and repeat the production offline/PWA checks against that origin. OPFS and service workers require a secure context (HTTPS or localhost).
