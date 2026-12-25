# Security

## Reporting

Please report suspected vulnerabilities privately through the repository’s GitHub security advisories rather than opening a public issue.

## Dependency checks

Run the following before a release:

```bash
npm audit --omit=dev --audit-level=high
npm audit
```

The lockfile pins Astro 7.4.9 and requires Node.js 22.23.4 or newer. The validated dependency set currently reports zero npm audit vulnerabilities, including the CSS/SVG transitive overrides. Keep the runtime and framework upgrades together, then rerun the full verification suite after future dependency changes.

Do not commit credentials, `.env` files, user notes, browser storage exports, or downloaded reference assets outside `docs/reference`.
