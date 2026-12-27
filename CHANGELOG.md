# Changelog

## Unreleased

### Added

- Imported the supplied DBMS Universe Drive reference archive into `docs/reference`.
- Scaffolded the Astro/React application with responsive light, dark, and sepia themes.
- Added the 14-module curriculum atlas and 79 enumerated lesson routes.
- Added the timeout-guarded SQLite WASM playground and eight SQL practice datasets.
- Added pure TypeScript FD, B+ tree, and schedule engines with unit/property tests.
- Added lab, practice, project, dashboard, notes, glossary, and architecture routes.
- Added CI, Playwright smoke tests, contribution docs, and license notices.
- Hardened framework dependencies and verified the browser smoke suite.
- Added learner-guided atlas starting points, deep-linked lesson practice, and mobile module-list guidance.
- Added authored guides for all 79 lessons while preserving the seven Module 07 interactive pilot records.
- Added deterministic interactions for all 20 laboratory routes and expanded the practice bank to 131 questions with combined filters and guide-specific links.
- Added official reference links, SQLite-linked SQL corpus validation, and Axe accessibility regression tests.
- Improved responsive scrolling, keyboard focus, and WCAG contrast across light, dark, and sepia themes.
- Added deterministic `teaching`/`1k`/`10k` dataset scaling and scale-aware seed downloads to the SQL playground.
- Added the timed GATE examination at `/practice/gate` with automatic grading, a scientific calculator, timeout submission, local misconception reports, and JSON export.
- Added native SQLite, PGlite, and DuckDB query-plan/index-benchmark laboratories, reusable lab playback controls, and B+ tree playback with an accessible node table and JSON state export.
- Added FSRS persistence that adapts to existing IndexedDB versions and key paths without rebuilding or deleting learner data, plus keyboard focus containment and restoration in global search.
- Added PGlite `EXPLAIN` non-mutation regression tests.
- Added ScheduleLab prefix playback, preset/reset controls, JSON analysis export, accessible operation/graph tables, and randomized schedule-analyzer property tests.
- Added Lab 11 blind-write view-serializability analysis, a blind-write preset, recoverable/ACA/strict checks with violation explanations, and full-schedule results in JSON export.
- Improved responsive header/navigation, lesson reading order, and mobile lab/practice spacing while preserving existing interactions and learner data.
- Added an original six-chapter cinematic query atlas with reversible Canvas 2D scenes, keyboard playback, static and reduced-motion alternatives, readable mobile diagrams, and focused regression coverage.
- Added fourteen illustrated chapter books, numbered lesson figures, formal theory lenses, and worked SQL study aids across all 79 lessons.
- Added locally hosted Geist/Geist Mono fonts and shadcn New York UI primitives, then repaired specialized workspace and lesson grid layouts across desktop and mobile.

### Notes

- The source blueprint says 76 lessons but enumerates 79; all 79 are preserved.
- Laboratory routes combine deterministic teaching models with browser-native engine experiments; the teaching models are not production storage or concurrency engines.
- The SQL workspace is currently in-memory, not a persistent OPFS/PGlite deployment. SQLite, PGlite, and DuckDB-Wasm execution and plan checks have passed their focused smoke tests.
- The remaining roadmap items and dataset/engine/scale combinations outside the verified smoke matrix are still being verified.
