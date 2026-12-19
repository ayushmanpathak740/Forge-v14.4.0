# FORGE v14.4.0 — remediation verification

**Baseline:** `FORGE_Student_Workspace_Consolidated.html` (v14.3.9)  
**Release type:** remediation candidate / modular static package  
**Verification date:** 2026-12-19

## Confirmed in this environment

| Check | Result |
|---|---:|
| Individual JavaScript syntax checks | 12/12 passed |
| Combined classic-script scope check | Passed; no duplicate top-level declarations |
| Playwright TypeScript test-file transpilation | Passed |
| Service-worker precache paths | 36/36 present |
| HTML local asset references | 29/29 present |
| GitHub Actions quality workflow | Added; not run by this environment |
| Offline Chromium smoke/compatibility suite | **67/67 passed** |
| Registered-view semantic audit | Passed at 1440, 768, 390 and 320 CSS px |
| Horizontal document overflow | None detected at those four viewport widths |
| Active controls named / form controls labelled | 0 unnamed controls / 0 unlabelled fields on tested views |
| Duplicate IDs | None detected on tested views |
| Schema/storage compatibility fixture | Passed; keys, database/store names and schema version remain unchanged |
| Local-storage fallback round-trip | Passed |
| Rich-text fallback sanitiser fixture | Script, event handler and `javascript:` URL removed; allowed formatting preserved |
| CSSOM runtime-style bridge | Passed; tested values applied without inline `style` attributes |
| CSS syntax parsing | Passed |

### Contrast token calculations

The selected text/background token pairs were calculated using the WCAG relative-luminance contrast formula. All listed pairs exceed 4.5:1 for normal text. These are token-pair calculations, not a claim that every rendered component has been audited for contrast.

| Theme | Text token | Background token | Contrast |
|---|---|---|---:|
| Light | `#211c1b` | `#f6f5f2` | 15.45:1 |
| Light muted | `#625854` | `#f6f5f2` | 6.33:1 |
| Maroon Glass | `#281c1d` | `#f1e9e6` | 13.77:1 |
| Maroon Glass muted | `#5f4d4b` | `#f1e9e6` | 6.62:1 |
| Dark | `#f4eef0` | `#1b1719` | 15.50:1 |
| Dark muted | `#c9babe` | `#1b1719` | 9.51:1 |

## Important checks not run

The sandbox prevented npm package installation (the `npm install` attempt timed out) and blocked normal Chromium navigation to the local HTTP server. Therefore the following have **not** been certified here:

- Full Playwright run and axe-core WCAG 2.2 scan.
- Real-origin IndexedDB persistence and browser storage quota behaviour.
- Service-worker installation, activation and an actual offline reload.
- Hosting response headers from `_headers` and enforcement of the production CSP by a normal HTTPS origin.
- DOMPurify's installed runtime path. `package.json` pins DOMPurify 3.5.1 and its postinstall script copies the library into `vendor/`; however `vendor/dompurify.min.js` is not present in this ZIP until `npm install` succeeds. The included native allowlist fallback was what the smoke fixture exercised. The Playwright suite includes an explicit check that the locally installed DOMPurify script is present and loaded after dependency installation.
- The external AI Worker backend. Its source was not part of the upload, so authentication, CORS, rate limiting, request validation and server-side API-key handling remain unreviewed.

To complete the release verification on a normal development machine or CI runner, follow the commands in `README.md`: `npm install`, `npx playwright install chromium`, `npm run check:syntax`, `npm run test:smoke`, `npm test`. The added GitHub Actions workflow runs these gates automatically after the package is committed to a GitHub repository. Deploy over HTTPS and test using a copy/export of existing FORGE data before replacing the current version.

## Scope notes

The app still uses `innerHTML` for application-authored template rendering. The journal's rich HTML passes through a restrictive sanitizer; other template data is escaped at interpolation points and the static source checks reject inline event and style attributes. This review did not establish that every possible imported-data path is immune to every XSS variant. The test suite and manual security review should be extended whenever new rendering paths are added.

The strict CSP requires external local scripts and stylesheets. Accordingly, the production deliverable is a versioned folder/PWA package (distributed as a ZIP), not a single self-contained HTML file. This preserves a strict policy without `unsafe-inline`.
