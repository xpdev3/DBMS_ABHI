# Development workflow

## Branch and commits

Work happens on the session branch supplied by the environment. Keep changes focused and use conventional, descriptive commit messages:

```text
docs: import DBMS Universe reference material
feat: scaffold DBMS Universe app foundation
feat: add curriculum atlas and lesson reader
feat: add offline SQL playground and practice datasets
feat: add tested database lab engines and prototypes
feat: add practice, projects, dashboard, and study tools
```

A commit should represent one reviewable change. Do not commit `node_modules`, `dist`, logs, local environment files, or browser test output. Generated source data is committed when it is needed by the application; large downloaded artifacts are not.

## Pull requests

Before opening a pull request:

1. Run `npm run check` and `npm run build`.
2. Run `npm run test:unit` and `npm run test:sql-corpus`.
3. Run `npm run test:e2e` when a Playwright browser is available.
4. Review the diff for broken routes, accidental credentials, and unrelated files.
5. Describe completed features and remaining roadmap items explicitly in the pull request.

## Data generation

The reference archive is the source for the development-time generators. After changing a reference document intentionally, run:

```bash
python3 scripts/generate_curriculum.py
python3 scripts/extract_datasets.py
```

Review the generated diff. Do not regenerate files merely to make unrelated edits.

## Dependency note

The lockfile pins Astro 7.4.9, @astrojs/react 7.1.11, and @astrojs/mdx 8.0.0 for Node.js 22.23.4+. This set passed type checking, the static build, unit/SQL tests, and browser smoke tests; `npm audit` reports zero vulnerabilities. CSS/SVG transitive overrides are intentional and covered by the build checks. Keep runtime and framework upgrades together after future changes.

## Testing notes

- Unit tests use Vitest and fast-check for deterministic engine invariants.
- SQL tests use the Node build of `sql.js` and execute the versioned seed files.
- Playwright smoke tests cover the main reading and interaction routes. Install Chromium with `npx playwright install chromium` before running them.
- The current SQL workspace is in-memory; do not describe it as persistent OPFS storage until that adapter is implemented.
