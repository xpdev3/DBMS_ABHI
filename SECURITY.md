# Security

## Reporting

Please report suspected vulnerabilities privately through the repository’s GitHub security advisories rather than opening a public issue.

## Dependency checks

Run the following before a release:

```bash
npm audit --omit=dev --audit-level=high
npm audit
```

The lockfile currently uses Astro 7.4.1 for compatibility with the sandbox’s Node 22.22 runtime. Newer Astro patch releases require Node 22.23.4 or newer; upgrade the runtime and Astro together when available, then rerun the full verification suite. The current audit has no high or critical findings after the CSS/SVG overrides; one moderate upstream Astro advisory remains at this pin.

Do not commit credentials, `.env` files, user notes, browser storage exports, or downloaded reference assets outside `docs/reference`.
