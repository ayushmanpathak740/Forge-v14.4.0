# FORGE v14.4.0 — modular remediation build

This build is derived from the uploaded FORGE v14.3.9 HTML baseline. It preserves the existing planner, academic workspace, personal workspace, journal, knowledge graph, AI interface, backup/recovery paths and data-store identifiers. The JavaScript is split into ordered classic-script modules so the original shared global bindings continue to work while each subsystem can be maintained and tested separately.

## Package layout

- `index.html` — application shell and strict CSP meta policy.
- `scripts/` — 12 ordered application modules, including the CSP-safe runtime style bridge.
- `styles/legacy-layer-01.css` through `legacy-layer-12.css` — original style blocks extracted as separately maintainable layers, loaded in their original cascade order for compatibility.
- `styles/forge-editorial.css` — new editorial visual layer: structured grids, larger type hierarchy, flatter neutral panels, restrained wine accents and subtle glass surfaces.
- `styles/runtime.css` — same-origin external stylesheet receiving validated CSSOM rules. No inline `style` attributes are needed for runtime layout values.
- `styles/print.css` — print presentation.
- `config/forge-config.js` — explicit allowlist for remote AI Worker origins.
- `service-worker.js`, `manifest.webmanifest`, `icons/` — offline shell and PWA assets.
- `tests/` and `tools/` — browser, accessibility, responsive, migration and static validation.
- `.github/workflows/quality.yml` — CI quality gates on pushes, pull requests and manual runs.

## Data compatibility

The live localStorage key (`academicCommandCenter2026`), legacy key (`cc12`), backup key (`academicCommandCenterBackup`), IndexedDB database (`AcademicCommandCenterDB`), object store (`records`) and data schema version (`12`) are preserved. Existing migration, validation, backup, recovery snapshot and save routines remain in place. The automated fixture checks that representative academic, task, project and journal records survive migration. It is not a substitute for testing against a copy of your own export before relying on the update. **Do not clear browser storage during installation.**

## Security model

The app uses a restrictive same-origin CSP: no `unsafe-inline`, no `unsafe-eval`, no blanket `https:` connection permission, and no inline style attributes. Production hosting should also send the response headers in `_headers`; meta CSP cannot enforce `frame-ancestors`.

Rich journal HTML is passed through DOMPurify with a narrow tag/attribute allowlist when the local package has been installed and copied into `vendor/`. A second native allowlist pass restricts markup, URL protocols and formatting. The native fallback is included so the app remains usable before dependencies have been installed; for the full selected security configuration, run `npm install` before deployment and verify that `vendor/dompurify.min.js` exists. No CDN dependency is used.

The AI Worker origin policy is fail-closed. By default only same-origin and localhost endpoints are accepted. For a remote Worker, add its exact origin (scheme + host + optional port) to `trustedAIOrigins` in `config/forge-config.js` **and** add that same exact origin to `connect-src` in both `_headers` and the CSP meta policy in `index.html`. Do not use `https:` or a broad `*.workers.dev` wildcard. The Worker backend was not included in the upload, so its authentication, CORS, rate limiting, request validation and API-key storage still require a separate backend audit.

## Install and run

Requires Node.js 20 or newer and a recent Python 3 installation.

```bash
npm install
npx playwright install chromium
npm run check:syntax
npm test
```

`npm install` runs the `postinstall` script, which copies the pinned DOMPurify distribution into `vendor/`, adds it to the service-worker app shell and loads it locally before the journal code. Serve the folder over HTTPS in production (or localhost for development). Opening the HTML as `file://` is not a valid test for service workers, PWA install, response headers or the AI Worker.

The Playwright suite covers Chromium desktop, tablet and mobile viewports, CSP/source constraints, local DOMPurify loading, axe WCAG 2.2 A/AA, keyboard skip navigation and modal focus, route-level semantics, overflow, journal sanitisation, data migration, IndexedDB persistence and service-worker precache assets. The offline Python smoke suite is runnable without npm dependencies:

```bash
python tests/quick_verify.py
```

For the complete local gate, run `npm run test:all`. GitHub Actions runs the syntax, smoke, Playwright and axe checks automatically when this folder is placed in a Git repository and pushed to GitHub.

## Verification boundaries

The build environment used for this remediation could not install npm packages or navigate the local HTTP server in Chromium due to sandbox restrictions. The 12 JavaScript modules and their combined classic-script scope can be syntax-checked, and the offline browser smoke harness can exercise the app using a synthetic origin and local-storage adapter. The Playwright + axe + actual IndexedDB + Service Worker + HTTP response-header suite must be run after `npm install` on a normal local machine or CI runner. The project is therefore a verified remediation build at the static/synthetic-smoke level, **not yet a fully certified production release**.
