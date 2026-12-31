# Decisions

Architecture, product and process decisions behind CV Manager, as Architecture Decision Records (ADRs). Read the related one before changing something it covers.

App paths (`src/`, `electron/`, `scripts/`, `build/`, `cv-templates/`) are relative to `apps/desktop` unless a decision says otherwise.

## How to record a decision

1. Add a section at the end with the next free number, using the format below, and its row in the index.
2. If it replaces another decision, mark that one *Superseded by ADR-NNNN* and reduce it to a summary.
3. If only a detail changed, correct it in place and add an *Updated* line.
4. Commit it together with the change it describes.

```markdown
<a id="adr-NNNN"></a>

## ADR-NNNN: Short title phrased as a decision

- **Status:** Proposed | Accepted | Superseded by ADR-NNNN | Deprecated
- **Date:** YYYY-MM-DD

### Context

What calls for a decision: facts, constraints and options considered.

### Decision

What was decided, in concrete and verifiable statements.

### Consequences

What is gained, what is lost, and what it requires going forward.
```

## Index

| ADR | Decision | Status | Date |
| --- | --- | --- | --- |
| [0000](#adr-0000) | Record decisions as ADRs | Superseded by [ADR-0026](#adr-0026) | 2026-11-02 |
| [0001](#adr-0001) | Desktop app built with Electron, React, Vite and TypeScript | Accepted | 2026-10-31 |
| [0002](#adr-0002) | pnpm and a controlled Electron install | Accepted | 2026-10-31 |
| [0003](#adr-0003) | Local distribution with ad-hoc signing | Superseded by [ADR-0029](#adr-0029) | 2026-10-31 |
| [0004](#adr-0004) | Figma-first design in a Boutique Minimalist style | Accepted | 2026-10-31 |
| [0005](#adr-0005) | Three-step flow with live preview | Accepted | 2026-10-31 |
| [0006](#adr-0006) | One data model for every template | Accepted | 2026-10-31 |
| [0007](#adr-0007) | The PDF is always a single Letter-width page | Accepted | 2026-11-02 |
| [0008](#adr-0008) | Clean start: nothing is saved automatically | Accepted | 2026-11-02 |
| [0009](#adr-0009) | `.cv` files associated with the app | Accepted | 2026-11-02 |
| [0010](#adr-0010) | UI in Spanish, English and Portuguese | Accepted | 2026-11-02 |
| [0011](#adr-0011) | Local import from the LinkedIn PDF | Accepted | 2026-11-01 |
| [0012](#adr-0012) | Single window: closing it quits the app | Accepted | 2026-11-02 |
| [0013](#adr-0013) | Fictional sample data and placeholders | Accepted | 2026-11-02 |
| [0014](#adr-0014) | How CV templates are built and added | Accepted | 2026-11-02 |
| [0015](#adr-0015) | Repository layout and conventions | Superseded by [ADR-0017](#adr-0017) | 2026-11-02 |
| [0016](#adr-0016) | Lint and type checks in CI | Accepted | 2026-11-02 |
| [0017](#adr-0017) | Turborepo monorepo with desktop and website apps | Accepted | 2026-11-02 |
| [0018](#adr-0018) | Promotional website built with Astro | Accepted | 2026-11-02 |
| [0019](#adr-0019) | pnpm 10 with settings in pnpm-workspace.yaml | Superseded by [ADR-0023](#adr-0023) | 2026-11-02 |
| [0020](#adr-0020) | Website language chosen in the browser, not in the URL | Accepted | 2026-11-02 |
| [0021](#adr-0021) | Releases prepared and published by GitHub Actions | Accepted | 2026-11-02 |
| [0022](#adr-0022) | Website hosted on GitHub Pages with a custom domain | Accepted | 2026-11-02 |
| [0023](#adr-0023) | Node.js 24 and pnpm 11, enforced with engines | Accepted | 2026-11-02 |
| [0024](#adr-0024) | Date pickers and formatted text in the CV data | Accepted | 2026-11-06 |
| [0025](#adr-0025) | In-app updates without Squirrel | Accepted | 2026-11-06 |
| [0026](#adr-0026) | One documentation folder, one decisions file | Accepted | 2026-12-31 |
| [0027](#adr-0027) | Keep Electron on a supported version | Accepted | 2026-12-31 |
| [0028](#adr-0028) | Design tokens in a shared package | Accepted | 2026-12-31 |
| [0029](#adr-0029) | Signed with Developer ID and notarized by Apple | Accepted | 2026-12-31 |

<a id="adr-0000"></a>

## ADR-0000: Record decisions as ADRs

- **Status:** Superseded by [ADR-0026](#adr-0026)
- **Date:** 2026-11-02

### Summary

Introduced decision records: one file per decision in `docs/adr/`, numbered in order and never renumbered, written in English with Context, Decision and Consequences. [ADR-0026](#adr-0026) keeps the numbering and the format and moves everything to this file.

<a id="adr-0001"></a>

## ADR-0001: Desktop app built with Electron, React, Vite and TypeScript

- **Status:** Accepted
- **Date:** 2026-10-31

### Context

The goal is a macOS app that opens from an icon like any native app, built with web technologies (HTML, CSS, JS/React), and able to produce PDFs that match the design exactly.

### Decision

- **Electron** (version policy in [ADR-0027](#adr-0027)) as the native shell: window with `titleBarStyle: hiddenInset`, native menu and system dialogs.
- **React + TypeScript** for the UI; **Vite** for development and builds (`base: './'` so it loads from disk).
- Strict process separation: the renderer has no Node access (`contextIsolation: true`, `nodeIntegration: false`); everything goes through `electron/preload.ts` (`window.cvApi`) and IPC channels in `electron/main.ts`.
- The PDF is produced with `webContents.printToPDF` (see [ADR-0007](#adr-0007)), so what you see is what prints.
- No state or styling libraries: state lives in React Context (`src/state.tsx`, `src/document.tsx`) and styles are plain CSS.

### Consequences

- One language across the whole app, and templates are regular React components.
- The app is as heavy as Electron (~200 MB installed); accepted in exchange for PDF fidelity.
- Any system access (files, dialogs) needs a new channel in preload + main.

<a id="adr-0002"></a>

## ADR-0002: pnpm and a controlled Electron install

- **Status:** Accepted
- **Date:** 2026-10-31
- **Updated:** 2026-12-31: pnpm version and settings now follow [ADR-0023](#adr-0023).

### Context

pnpm was requested as the package manager. With pnpm, the Electron binary downloaded by its postinstall ended up incomplete on macOS (missing `path.txt` and `_CodeSignature`), and macOS blocked it as “malware” when running `pnpm dev`.

### Decision

- **pnpm** (version pinned by `packageManager`, see [ADR-0023](#adr-0023)) with `nodeLinker: hoisted` in `pnpm-workspace.yaml`, so electron-builder can find dependencies.
- Only the dependencies listed in `allowBuilds` run install scripts.
- `scripts/instalar-electron.mjs` (postinstall and `pnpm reparar:electron`) downloads Electron with `@electron/get`, unzips it with `ditto`, clears quarantine attributes (`xattr -cr`), writes `path.txt` and re-signs it ad-hoc (`codesign --force --deep --sign -`), then verifies the signature.
- `pnpm dev` (`scripts/dev.mjs`) ensures that install, starts Vite and launches Electron.

### Consequences

- `pnpm install` leaves an Electron build that macOS accepts with no manual steps.
- If an Electron update changes the zip layout, that script is the single place to review.

<a id="adr-0003"></a>

## ADR-0003: Local distribution with ad-hoc signing

- **Status:** Superseded by [ADR-0029](#adr-0029)
- **Date:** 2026-10-31

### Summary

Without an Apple Developer account, the `.app` was signed ad hoc by an `afterPack` hook (`scripts/adhoc-sign.cjs`) and not notarized, so everyone had to allow the first launch by hand. Versions up to 0.2.0 were published this way. The hook remains for local builds on a Mac without a certificate.

<a id="adr-0004"></a>

## ADR-0004: Figma-first design in a Boutique Minimalist style

- **Status:** Accepted
- **Date:** 2026-10-31

### Context

Before writing code, a modern and intuitive design had to be approved. Several color and typeface variants were explored.

### Decision

- The design is defined and approved in Figma first; code implements it (and Figma is updated when the UI changes in a meaningful way).
- **Boutique Minimalist** style: warm light surfaces, generous whitespace, hairline borders, soft shadows.
- **Plum `#5B3F73`** accent (red was rejected).
- Typography: **Josefin Sans Light** (sans-serif, bundled via `@fontsource`) for titles; **SF Pro** (system) for the UI.
- UI icons: **react-icons / Phosphor** (`react-icons/pi`), regular weight.
- Details live in [`design.md`](design.md); product context in [`context.md`](context.md).

### Consequences

- The UI has a consistent identity; any new screen must follow [`design.md`](design.md).
- CV templates do **not** inherit this style: each one reproduces its mockup ([ADR-0014](#adr-0014)).

<a id="adr-0005"></a>

## ADR-0005: Three-step flow with live preview

- **Status:** Accepted
- **Date:** 2026-10-31

### Context

The goal is to produce a CV without friction: choose how it looks, fill in the data, export.

### Decision

- Three views: **Template** (gallery), **Details** (form by sections with live preview) and **Export** (large preview, options and PDF).
- Users can always move between steps and switch templates without losing data.
- The Details sidebar uses one icon per section and opens on “Photo and name” by default.
- Shortcuts: ⌘1/⌘2/⌘3 switch steps, ⌘E exports, ⌘I imports from LinkedIn, ⌘S/⇧⌘S save, ⌘O opens.
- Data actions: import from LinkedIn, restore the sample data and clear everything.

### Consequences

- Every new feature must live in one of the three steps; no standalone screens without an ADR.

<a id="adr-0006"></a>

## ADR-0006: One data model for every template

- **Status:** Accepted
- **Date:** 2026-10-31

### Context

Switching templates must never lose information, and adding templates must not require changing the form.

### Decision

- `CvData` (`src/types.ts`) is the only model: photo, name, title, profile, contact, links, experience (with achievements), education, skills (level 0–100), languages (level and label) and a note.
- Templates only **read** `CvData`; they never store data of their own.
- Colors are per template (`colors[templateId]`: `primary`, `text`, `accent`) with defaults in `src/templates/registry.ts`.
- Anything a template cannot show is omitted; sections a mockup has but the model lacks (references, interests, certifications…) are covered by **Note**, or need an ADR that extends the model.
- Extending `CvData` means updating the form, the LinkedIn import, `.cv` files (backward compatible) and every template.

### Consequences

- Switching templates is instant and lossless.
- The model is deliberately small; growing it is an explicit decision.

<a id="adr-0007"></a>

## ADR-0007: The PDF is always a single Letter-width page

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

Originally there was an A4/Letter option and long content split across pages. It was decided that the CV is always a single sheet.

### Decision

- No page-size selector. The page is **612 pt wide (Letter)** and **at least 792 pt tall (Letter)**; when content doesn't fit, it **grows downward only**.
- Templates are laid out in **pt** on that width; `--page-h` is the minimum height.
- On export, the print copy (`.print-root`) is measured, `@page { size: 612pt <height>pt }` is set and `printToPDF` receives the same size in inches.
- The UI shows the real size (e.g. “1 page · 8.5 × 11.2 in”) and notes when the sheet is taller than Letter.

### Consequences

- There are never page breaks or split content.
- A very long CV produces a non-standard sheet; accepted because the main use is digital.

<a id="adr-0008"></a>

## ADR-0008: Clean start: nothing is saved automatically

- **Status:** Accepted
- **Date:** 2026-11-02
- **Updated:** 2026-11-06: exception for the updates setting ([ADR-0025](#adr-0025)).

### Context

The app used to autosave the CV and reopen it. It was requested that every launch starts from scratch, with the sample data and no file.

### Decision

- No autosave and no browser storage for the CV. The only stored setting is **Update automatically** (`updates.json`, [ADR-0025](#adr-0025)).
- On launch, the app deletes what earlier versions stored (`cv.json`, `prefs.json`) and clears the session's localStorage, sessionStorage, IndexedDB and caches.
- It always opens on the **Template** step, with the **sample data** and no file loaded.
- The only way to keep a CV is to save it as a `.cv` file ([ADR-0009](#adr-0009)).
- If there are unsaved changes when closing the window or quitting (⌘Q), the app asks Save / Don't Save / Cancel. Untouched sample data does not count as changes.

### Consequences

- Privacy and predictability: no personal data stays on the machine unless the user decides so.
- Closing without saving loses the work; the close prompt mitigates that risk.

<a id="adr-0009"></a>

## ADR-0009: `.cv` files associated with the app

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

CVs need to be saved and reopened, and opened by double-clicking in Finder.

### Decision

- **`.cv`** extension with readable JSON: `{ format: "cv-manager", version: 1, savedAt, document: { template, colors, data, fileName, cvLang } }`. It doesn't include window state or the UI language.
- On open, colors for templates missing from the file are filled in and the template id is validated, so files from earlier versions still open.
- macOS: `fileAssociations` (Editor role, Owner rank) and an exported UTI `com.juanmsl.cvmanager.cv` with its own icon (`build/cv-document.icns`). Double-click, dropping on the Dock icon and “Open Recent” open the file.
- The window reflects the file: title, `setRepresentedFilename` and the “edited” dot (`setDocumentEdited`).

### Consequences

- Files are portable and can be versioned or inspected by hand.
- Incompatible format changes require bumping `version` and migrating on open.

<a id="adr-0010"></a>

## ADR-0010: UI in Spanish, English and Portuguese

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

The app must work in three languages, and sometimes the UI should be in one language and the CV in another.

### Decision

- Custom i18n, no library: `src/i18n/es.ts` is the base; `en.ts` and `pt.ts` must have exactly the same keys (enforced by the `Dict` type). Native menu and dialog strings live in `electron/i18n.ts`.
- **UI language: always the system language** on launch (the first of the system's preferred languages that is es/en/pt; if none is, **English**). It can be changed at any time (Template step selector or View → Language) and lasts until the app closes; it is not stored.
- **CV language** (printed section titles) is independent, chosen in Export and saved in the `.cv`; it follows the UI language by default.
- User-written content is never translated.

### Consequences

- Every new UI or template string is added in all three languages in the same change.

<a id="adr-0011"></a>

## ADR-0011: Local import from the LinkedIn PDF

- **Status:** Accepted
- **Date:** 2026-11-01

### Context

Filling the form from scratch is tedious; LinkedIn can export a profile as a PDF.

### Decision

- A modal explains how to download the profile PDF and lets the user upload it right there.
- Text is extracted with **pdfjs-dist** (lazy-loaded) and interpreted by a custom parser (`src/linkedin/`) that recognizes headings in Spanish, English and Portuguese.
- Everything happens on the device; the PDF is never sent to any service.
- The import replaces the CV data but keeps the photo, the template and the colors.

### Consequences

- It depends on LinkedIn's PDF layout; if that changes, `parse.ts` is adjusted.

<a id="adr-0012"></a>

## ADR-0012: Single window: closing it quits the app

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

On macOS, apps usually stay open in the Dock after the window closes, which was confusing here.

### Decision

- The app has a single window. Closing it quits the app on macOS too (`window-all-closed` → `app.quit()`), after the unsaved-changes prompt when it applies.

### Consequences

- Simple behavior, consistent with the clean start ([ADR-0008](#adr-0008)).

<a id="adr-0013"></a>

## ADR-0013: Fictional sample data and placeholders

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

The repository may be public. The first sample data belonged to a real person.

### Decision

- The sample data (`src/sample.ts`) and field placeholders (`ph.*` in i18n) use an invented profile: **Jhon Doe**, product designer, email and sites on `example.com`, invented companies and schools.
- The sample data exists in Spanish, English and Portuguese (same person, dates and levels; proper names unchanged). The app starts with the version of the active language, and while the sample is untouched it follows language changes.
- Real personal data (names, phone numbers, emails, photos) is never committed.

### Consequences

- Screenshots and demos can be shared without exposing anyone.

<a id="adr-0014"></a>

## ADR-0014: How CV templates are built and added

- **Status:** Accepted
- **Date:** 2026-11-02
- **Updated:** 2026-12-31: templates are declared in a single registry.

### Context

Templates are based on mockups (`cv-templates/Template N.jpg`) and must look the same in the preview and in the PDF. There are ten so far.

### Decision

- Each template is its own React component in `src/templates/<Name>.tsx` with its CSS in `<Name>.css`, its own class prefix (`lin-`, `mar-`…), measurements in **pt**, and colors only through `--cv-primary`, `--cv-text` and `--cv-accent`.
- Styles shared by every template are in `base.css`, which `registry.ts` imports first so that each template can override them.
- Page backgrounds use `.cv-page.cv-<id>` (the base `.cv-page` sets a white background).
- Shared pieces live in `shared.tsx` (photo, highlight) and `parts.tsx` (contact items with icons, achievements).
- Adding a template means:
  1. Save the mockup in `cv-templates/`.
  2. Create the component and its CSS, and add one entry to `src/templates/registry.ts` with the id, the component and the default colors.
  3. Add `tpl.<id>.name/desc` in all three languages (the type check fails without them).
  4. Check with the sample data, with and without a photo, that the PDF is a single page.
- The mockup's **style** is reproduced, not its content; sections the model lacks are omitted or covered by Note ([ADR-0006](#adr-0006)).
- Fonts: system fonts and Josefin Sans; script styles use macOS fonts with fallbacks (`Snell Roundhand`, `Apple Chancery`, `cursive`).

### Consequences

- Templates are independent; changing one doesn't break another.
- Current templates: 1 Dark column, 2 Portrait with timeline, 3 Editorial accent, 4 Fine line, 5 Classic frame, 6 Executive, 7 Soft cards, 8 Boutique, 9 Gray panel, 10 Serene.

<a id="adr-0015"></a>

## ADR-0015: Repository layout and conventions

- **Status:** Superseded by [ADR-0017](#adr-0017)
- **Date:** 2026-11-02

### Summary

Set the original single-app layout (`src/`, `electron/`, `scripts/`, `docs/`, `cv-templates/`, `build/` at the root). [ADR-0017](#adr-0017) moved it to `apps/desktop`. Two conventions from it still apply:

- Repository documentation is written in English; the app UI is localized ([ADR-0010](#adr-0010)).
- `.gitignore` excludes dependencies, builds (`dist/`, `release/`), `Claude outputs/`, OS and editor files.

<a id="adr-0016"></a>

## ADR-0016: Lint and type checks in CI

- **Status:** Accepted
- **Date:** 2026-11-02
- **Updated:** 2026-12-31: build step and release packaging, added after this decision.

### Context

The project only had `tsc` as a local check, run by hand. With pull requests on GitHub, every change should be checked automatically and consistently before it reaches `main`.

### Decision

- **ESLint** with flat config (`eslint.config.mjs`):
  - `src/**/*.{ts,tsx}`: `@eslint/js` recommended, `typescript-eslint` recommended and `eslint-plugin-react-hooks` recommended (browser globals). Unused variables are errors unless prefixed with `_`.
  - `electron/**/*.ts`: the same TypeScript rules with Node globals. `scripts/**`: `@eslint/js` recommended.
  - `eslint-plugin-react-refresh` is not used: context providers intentionally export hooks and helpers next to components.
- `pnpm lint` runs `eslint . --max-warnings 0`: warnings fail too.
- `pnpm typecheck` runs `tsc --noEmit` (strict mode, no unused locals/parameters), once for the interface and once for the main process.
- **GitHub Actions** (`.github/workflows/lint-typecheck-build.yml`, originally `ci.yml`) runs on every pull request (only; not again after merging into `main`), on `ubuntu-latest` with the Node.js version from `.nvmrc` and the pnpm version from `packageManager` (see [ADR-0023](#adr-0023)):
  - `pnpm install --frozen-lockfile` with `ELECTRON_SKIP_BINARY_DOWNLOAD=1` (the Electron binary isn't needed for these checks; `scripts/instalar-electron.mjs` only runs on macOS).
  - Lint and type check for every app (`pnpm turbo run lint typecheck --continue`, so one failure doesn't hide the others), then `pnpm turbo run build`.
- All of them must pass before merging.

### Consequences

- Style and type errors are caught on every PR without depending on anyone's machine.
- The lockfile must be committed and up to date (`--frozen-lockfile`).
- Packaging the macOS app is not part of the pull request checks; the release workflow does it ([ADR-0021](#adr-0021)).

<a id="adr-0017"></a>

## ADR-0017: Turborepo monorepo with desktop and website apps

- **Status:** Accepted
- **Date:** 2026-11-02
- **Updated:** 2026-12-31: pnpm settings ([ADR-0023](#adr-0023)), the shared `docs/` folder ([ADR-0026](#adr-0026)) and `packages/` ([ADR-0028](#adr-0028)).

### Context

Besides the desktop app, the project needs a public website to promote the app and let people download it. Keeping both in one repository makes it easy to share decisions, tooling and CI, while each app keeps its own stack.

### Decision

- The repository is a **pnpm workspace** (`pnpm-workspace.yaml`: `apps/*` and `packages/*`) orchestrated with **Turborepo** (`turbo.json`).
- Apps:
  - `apps/desktop` — package `@cv-manager/desktop`: everything that used to be at the root (src, electron, scripts, build icons, `cv-templates/` mockups, `index.html`, Vite, TypeScript and ESLint config). Its `docs/PRODUCT.md` and `.impeccable/` live with it, because they describe that app.
  - `apps/website` — package `@cv-manager/website` ([ADR-0018](#adr-0018)).
- Code used by both apps lives in `packages/`: `packages/tokens` ([ADR-0028](#adr-0028)).
- The root keeps only workspace files: `package.json` (`packageManager`, `engines`, Turborepo scripts), `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`, `.nvmrc`, `.gitignore`, `.github/`, the README, the changelog and `docs/` (project-wide documentation).
- Turborepo tasks: `build` (cached, outputs `dist/**`), `lint`, `typecheck`, and `dev` / `dist` (not cached). Root scripts: `dev`, `dev:desktop`, `dev:website`, `build`, `lint`, `typecheck`, `dist:desktop`.
- `nodeLinker: hoisted` stays for the whole workspace (electron-builder needs a flat `node_modules`). Consequences for the desktop app:
  - `scripts/instalar-electron.mjs` locates Electron with Node resolution instead of `./node_modules`.
  - All desktop dependencies are `devDependencies`: Vite bundles them into `dist/`, so the packaged app ships no `node_modules`.
  - `electron` is pinned to an exact version, because electron-builder reads it from `package.json` when it isn't in the app's own `node_modules`.
- Paths in earlier ADRs (`src/`, `electron/`, `scripts/`, `build/`, `cv-templates/`) are relative to `apps/desktop`.
- CI ([ADR-0016](#adr-0016)) runs `pnpm turbo run lint typecheck --continue` and `pnpm turbo run build` for every app.
- This ADR supersedes the layout in [ADR-0015](#adr-0015); its conventions about English docs and `.gitignore` still apply.

### Consequences

- One install, one lockfile and one CI for both apps; each app can use the stack that suits it.
- Commands change: `pnpm dev:desktop` / `pnpm dist:desktop` from the root, or the usual scripts inside `apps/desktop`.
- Upgrading Electron means changing its exact version in `apps/desktop/package.json`.

<a id="adr-0018"></a>

## ADR-0018: Promotional website built with Astro

- **Status:** Accepted
- **Date:** 2026-11-02
- **Updated:** 2026-12-31: design, download link and hosting are settled.

### Context

The website's job is to present CV Manager, explain what it does and offer the macOS download. In the future it should also accept donations to support the project. The options considered were Vite + React (same stack as the desktop app), Astro and Next.js.

### Decision

- `apps/website` uses **Astro**, static output (`output: 'static'`).
  - Marketing pages are mostly content: Astro ships plain HTML with little or no JavaScript, which is fast and good for SEO.
  - React components can still be added where interactivity is needed (`@astrojs/react`), so the desktop app's React knowledge carries over.
  - Next.js was discarded as more than a landing page needs.
- Donations (future): start with a hosted option that needs no backend (a Stripe Payment Link, GitHub Sponsors, Ko-fi or Buy Me a Coffee) linked or embedded from the site. If a custom checkout is needed later, Astro can add server endpoints with a deployment adapter (Vercel, Netlify, Cloudflare) without changing framework. That choice gets its own ADR.
- Tooling: `astro check` for type checking and ESLint with `eslint-plugin-astro` and `typescript-eslint`, wired into Turborepo and CI like the desktop app.
- The site follows the app's brand (plum `#5B3F73`, warm stone background) and was designed first in Figma, like the app ([ADR-0004](#adr-0004)).
- The download button links straight to the installer of the latest GitHub release ([ADR-0021](#adr-0021)).

### Consequences

- The website builds to static files that can be hosted anywhere (GitHub Pages, Vercel, Netlify, Cloudflare Pages); [ADR-0022](#adr-0022) chose GitHub Pages.
- A second framework lives in the repo, isolated in its own app.

<a id="adr-0019"></a>

## ADR-0019: pnpm 10 with settings in pnpm-workspace.yaml

- **Status:** Superseded by [ADR-0023](#adr-0023)
- **Date:** 2026-11-02

### Summary

Moved every pnpm setting to `pnpm-workspace.yaml` and removed `.npmrc` and the `pnpm` field of `package.json`, because pnpm 9 ignored settings in that file and silently fell back to the isolated linker, which breaks electron-builder. The single settings file still applies; [ADR-0023](#adr-0023) replaced pnpm 10 with pnpm 11 and `onlyBuiltDependencies` with `allowBuilds`.

<a id="adr-0020"></a>

## ADR-0020: Website language chosen in the browser, not in the URL

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

The website is available in Spanish, English and Portuguese. The first build used one route per language (`/`, `/en/`, `/pt/`). We prefer a single URL that always opens in the visitor's language, consistent with the desktop app, which follows the system language ([ADR-0010](#adr-0010)).

The site is static ([ADR-0018](#adr-0018)), so there is no server that can read `Accept-Language` or a cookie.

### Decision

- **One page, three versions.** `src/pages/index.astro` renders the full landing once per language, each inside `<div data-lang="…">`. CSS shows only the version that matches `<html lang>`; the others are `display: none`, so they are hidden from assistive technology too.
- **Language resolution**, done by a small inline script in `<head>` before the first paint:
  1. The language the visitor picked before, stored in `localStorage` (`cv-manager:lang`).
  2. Otherwise the first browser language (`navigator.languages`) that is `es`, `en` or `pt`.
  3. Otherwise **English**.
- **Switching** with the language buttons (header and footer) updates `<html lang>`, the document title and `localStorage`, without reloading. Focus moves to the equivalent button in the newly visible version.
- `localStorage` over a cookie: nothing on the server needs it, and it is never sent with requests.
- Element ids must be unique across the three versions: section anchors use per-language slugs (`SLUGS` in `src/i18n/ui.ts`), and other ids get a `-<lang>` suffix.
- Sample content (sheet images and template thumbnails) is exported from the desktop app with the sample data of each language, so every version reads fully translated.

### Consequences

- One shareable URL; visitors land in their language with no redirect and no flash of another language.
- Without JavaScript the page shows English.
- The HTML carries the three versions (about three times the text). Images of hidden versions are lazy-loaded, so they are not downloaded.
- Search engines index a single URL, mainly in English. If per-language indexing becomes important, revisit this decision (for example, add `?lang=` variants with `hreflang`).

<a id="adr-0021"></a>

## ADR-0021: Releases prepared and published by GitHub Actions

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

The website's download button points to the latest GitHub release (`releases/latest`), so every version needs a release with the `.dmg`. Bumping the version, writing the changelog and building the installer by hand is easy to get wrong and makes the installer depend on a personal Mac.

### Decision

A release has two steps, each a workflow:

1. **Prepare** (`.github/workflows/prepare-release.yml`, run by hand from `main` with a `patch`, `minor` or `major` input):
   - Bumps `version` in `apps/desktop/package.json` (semantic versioning).
   - Adds a section `## [X.Y.Z] - date` to the top of `CHANGELOG.md` with GitHub's automatic release notes: the pull requests merged since the previous `v*` tag.
   - Pushes the branch `release/vX.Y.Z` and opens the pull request `release: vX.Y.Z` with that changelog.
2. **Release** (`.github/workflows/release.yml`, runs when a `release/v*` pull request is merged into `main`):
   - **Build job** (`macos-15`, Apple Silicon; GitHub retired the `macos-14` image on 2026-11-02): checks out the merge commit, checks that the branch matches the version, runs lint and type check for the desktop app and builds the `.dmg` with electron-builder (`--mac --arm64 --publish never`). The app is signed and notarized ([ADR-0029](#adr-0029)).
   - **Release job**: creates the tag `vX.Y.Z` on the merge commit and the GitHub release with the `.dmg` and a `SHA256SUMS.txt`. The notes are `.github/release-notes.md` (download and requirements) followed by the version's section of `CHANGELOG.md`. Versions with a suffix (`1.0.0-beta.1`) are marked as pre-releases.
   - Run by hand, it builds the `.dmg` and attaches it to the run, to test a build without publishing. With the `publish` input checked (only from `main`), it also creates the tag and the release for the version in `apps/desktop/package.json`; this recovers a release whose run after the merge failed or was cancelled.
- The tag is created at release time, on the commit in `main`, so it is correct whatever merge method is used (merge, squash or rebase).
- The installer has a stable name without the version, `CV-Manager-macOS-arm64.dmg` (`mac.artifactName`), so the website links straight to the file in the latest release: `https://github.com/juanmsl/cv-manager/releases/latest/download/CV-Manager-macOS-arm64.dmg`. GitHub resolves `latest` to the newest release that is not a pre-release, so the link never needs updating. The version is in the release title and tag.
- Only the desktop app is versioned; the website has no releases.

### Consequences

- Releasing is: run *Prepare release*, review the pull request (the changelog can be edited there), merge it.
- The repository must allow GitHub Actions to create pull requests (Settings → Actions → General → Workflow permissions).
- Pull requests opened with the default `GITHUB_TOKEN` don't trigger other workflows, so CI doesn't run on the release pull request. Adding a `RELEASE_TOKEN` secret (fine-grained token with *Contents* and *Pull requests* read and write) makes the workflow use it, and CI runs.
- Only Apple Silicon builds are published; an Intel or universal build would need another target.
- macOS runners count more minutes than Linux ones on private repositories; the build runs only for release pull requests or by hand.

<a id="adr-0022"></a>

## ADR-0022: Website hosted on GitHub Pages with a custom domain

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

The website ([ADR-0018](#adr-0018)) is fully static: one `index.html` plus assets. It needs free hosting with HTTPS, ideally next to the code and the releases it links to. Donations, when they arrive, are planned as links to an external service, which a static host can serve.

### Decision

- The site is published on **GitHub Pages** at **https://cv-manager.juanmsl.com**.
- `.github/workflows/deploy-website.yml` builds `apps/website` with pnpm and Turborepo and deploys `apps/website/dist` with the official Pages actions (`upload-pages-artifact`, `deploy-pages`). It runs on pushes to `main` that change the website, the lockfile or the workflow, and by hand.
- `site` in `astro.config.mjs` is the custom domain, so the canonical URL is absolute. The site is served from the root, so no `base` path is needed.
- The custom domain is set in the repository's Pages settings. A `CNAME` file is not needed: Pages ignores it when deploying from a workflow.
- DNS: a `CNAME` record `cv-manager` → `juanmsl.github.io` in the `juanmsl.com` zone.

### Consequences

- No extra account or service: code, releases and website live in the same repository.
- No server-side code. If donations ever need it (for example, creating payment sessions or receiving webhooks), move to a host with serverless functions; the site itself doesn't depend on anything specific to Pages.
- No preview deployments for pull requests; CI still builds the site on every pull request ([ADR-0016](#adr-0016)).

<a id="adr-0023"></a>

## ADR-0023: Node.js 24 and pnpm 11, enforced with engines

- **Status:** Accepted
- **Date:** 2026-11-02

### Context

GitHub Actions deprecated the Node.js 20 runtime for actions, and the workflows used action versions that still targeted it (`checkout@v4`, `setup-node@v4`, `upload-artifact@v4`, `pnpm/action-setup@v4`). The projects themselves also ran on Node.js 20. pnpm 11 requires Node.js 22 or later and replaces the build-script settings used in [ADR-0019](#adr-0019).

### Decision

- **Node.js 24** for development and CI: `.nvmrc` contains `24`.
- **pnpm 11.10.0**: `packageManager: pnpm@11.10.0` in the root `package.json`.
- **Enforced on install:** the root `package.json` declares `engines` (`node >=24`, `pnpm >=11.10.0`) and `pnpm-workspace.yaml` sets `engineStrict: true`, so `pnpm install` fails instead of warning when either is older.
- **Build scripts:** pnpm 11 removed `onlyBuiltDependencies`; `pnpm-workspace.yaml` uses `allowBuilds` (`electron`, `esbuild`, `sharp`: `true`). pnpm 11 fails the install when a dependency with install scripts isn't listed, so new ones must be added as `true` or `false`.
- **Workflows:**
  - `pnpm/setup@v3` (successor of `pnpm/action-setup` for pnpm 11) installs pnpm from `packageManager` and Node.js from `.nvmrc` (passed explicitly as `node-version-file`, so a job never falls back to the runner's own Node.js, which is 22 on `macos-15`), and caches the pnpm store; dependencies are still installed with `pnpm install --frozen-lockfile`.
  - Actions on the Node.js 24 runtime: `actions/checkout@v7`, `actions/upload-artifact@v7`, `actions/download-artifact@v8`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`.
  - `ci.yml` is renamed `lint-typecheck-build.yml` ("Lint, type check and build"), which describes what it does, and runs only on pull requests (not again on pushes to `main`).

### Consequences

- One place for each version: `.nvmrc` (Node.js) and `packageManager` (pnpm); CI and local installs read the same values.
- Contributors on Node.js 20 or 22 get a clear error on `pnpm install`.
- If the branch protection rule requires the old check name (`checks` job of *CI*), it has to be updated to the renamed workflow.

<a id="adr-0024"></a>

## ADR-0024: Date pickers and formatted text in the CV data

- **Status:** Accepted
- **Date:** 2026-11-06

### Context

Start and end dates were free text ("2021"), so every template printed whatever was typed and none could choose its own format. Descriptions (profile, experience, education, note) were plain textareas: no bold, no lists.

### Decision

#### Dates

- Dates are stored as **partial ISO 8601 text** with the precision the person chose: `"2021"` (year), `"2021-03"` (year and month) or `"2021-03-15"` (full date). Existing `.cv` files keep working: a year is already valid, and any other text is shown as it was typed.
- The editor uses a custom picker (`components/DateField.tsx`): a Year / Month / Day switch, then a grid of years, months or days. It follows the app's language (month names, first day of the week) and can clear the date. "I currently work here" still replaces the end date.
- **Each template decides how to show dates** with `period(start, end, current, present, dateFormat(t, style))` and `formatDate` (`src/dates.ts`), in the CV language. Styles: `year` (2021), `short` (mar 2021 · 15 mar 2021), `long` (marzo de 2021) and `numeric` (03/2021). A date with less precision than the style shows what it has. Current choices: Columna, Marco, Tarjetas, Sereno → short; Lineal, Panel → long; Editorial, Ejecutivo → numeric; Retrato, Boutique → year.
- The LinkedIn import keeps the month when the PDF has it ("marzo de 2021" → `2021-03`).

#### Formatted text

- Profile, note and the experience and education descriptions use a Notion-style editor (`components/RichField.tsx`, Tiptap with the Markdown extension): Markdown shortcuts are formatted as you type (`**bold**`, `*italic*`, `- ` and `1. ` lists), and selecting text shows a small toolbar. Headings, quotes, code and rules are turned off; links are kept.
- The value is stored as **Markdown text**, so the data model and `.cv` files don't change shape, and old plain text is still valid.
- Templates render it with `<Rich>` (`templates/shared.tsx`): `marked` (with line breaks kept) and `DOMPurify` limited to paragraphs, emphasis, lists and links. List styles come from `.cv-rich` in `base.css`, not from each template's own bullet styles.
- The "Achievements" list of each experience stays as it is.

### Consequences

- Templates can format dates per design without changing the data, and a new template only picks a style.
- New dependencies in the desktop app: `@tiptap/*` (editor), `marked` and `dompurify` (rendering).
- Text typed with Markdown characters (for example `*`) in old files can now render as formatting.

<a id="adr-0025"></a>

## ADR-0025: In-app updates without Squirrel

- **Status:** Accepted
- **Date:** 2026-11-06
- **Updated:** 2026-12-31: the checksum file is required, and signed apps check the Apple team ([ADR-0029](#adr-0029)).

### Context

New versions are published as GitHub releases ([ADR-0021](#adr-0021)) with `CV-Manager-macOS-arm64.dmg` and `SHA256SUMS.txt`. People should be able to update from the app: check on demand, get a notice when there is a new version, install it replacing the current one, and optionally do it all automatically.

The usual tool, `electron-updater` (Squirrel.Mac), only works with apps signed with an Apple Developer ID: it checks that the new version has the same designated requirement as the installed one. CV Manager was signed ad hoc ([ADR-0003](#adr-0003)) when this was decided, so that check always failed.

### Decision

A small updater in the main process (`electron/updater.ts`):

1. **Check:** GitHub's `releases/latest` API for `juanmsl/cv-manager`, compared with `app.getVersion()` (semver). Pre-releases are not offered. It runs 4 seconds after launch, every 6 hours while the app is open, and from **CV Manager → Check for Updates…**. Only GitHub is contacted; no CV or personal data is sent.
2. **Download:** the release's `.dmg`, with progress, verified against the release's `SHA256SUMS.txt`. A release without that file is not installed.
3. **Prepare:** the `.dmg` is mounted read-only (`hdiutil`), `CV Manager.app` is copied to a temporary folder (`ditto`), and its version, minimum macOS version and signature (`codesign --verify --deep --strict`) are checked. If the installed app is signed with Developer ID, the new one must be from the same Apple team.
4. **Install:** when the app quits, a detached shell script waits for the process to end, moves the installed app aside, copies the new one into its place, restores the old one if the copy fails, and reopens it when the person chose **Restart and update**. The new app is not quarantined because the download is made by the app itself, not by a browser.
   - Unsaved changes still go through the usual "Save changes?" dialog before quitting.
   - If the app cannot be replaced (running from the `.dmg`, from a read-only location, or in development), the downloaded installer is opened instead so the person can drag the app to Applications.

In the interface (`components/UpdateToast.tsx`), a notice in the bottom-right corner shows: new version available (with a link to the release notes, **Download and install**, and the automatic-updates checkbox), download progress, ready to install (**Restart and update**, or it installs when the app quits), and errors with **Try again**.

**Update automatically** (menu checkbox and notice checkbox) downloads new versions in the background and installs them when the app quits. It is off by default and is the only setting the app stores: `updates.json` in the app's data folder. This is an exception to [ADR-0008](#adr-0008), which keeps no CV data or other preferences between launches.

### Consequences

- Updates also work from the versions signed ad hoc (up to 0.2.0). Those only check that the download is intact, not who published it.
- The update check is a network request, so the app now goes online when opened, if a connection is available. Everything else still works offline.
- The installer is named `CV-Manager-macOS-arm64.dmg` in every release, which the updater looks for first.

<a id="adr-0026"></a>

## ADR-0026: One documentation folder, one decisions file

- **Status:** Accepted
- **Date:** 2026-12-31

### Context

Decisions were spread over 26 files plus an index, some of them partly outdated by later ones. The design system lived inside the desktop app although the website uses it too, and nothing listed all the documentation.

### Decision

- Project documentation lives in `docs/`, in lowercase file names: [`README.md`](README.md) (index), [`context.md`](context.md), [`project.md`](project.md), [`architecture.md`](architecture.md), [`design.md`](design.md) and this file, `decisions.md`.
- Every decision is a section of this file. Numbers (`ADR-NNNN`) are kept and never reused, so references in code, workflows and commits stay valid. `#adr-NNNN` links to a section.
- A **new or reversed decision** gets a new section at the end and a row in the index. The section it replaces is marked *Superseded by ADR-NNNN* and cut down to a short summary.
- A **detail that changed** without changing the decision (a version, a path) is corrected in place, with an *Updated* line. The full history is in git.
- `design.md` is the design system of both apps. Each app keeps its own `docs/PRODUCT.md`, which the Impeccable design tool reads per app; `context.md` summarizes them.
- Each fact has one home; the other documents link to it.

### Consequences

- One file to read or search for every decision, and it describes the project as it is today.
- Two branches that add a decision at the same time conflict in this file and must agree on the number.
- The original ADR files can be read in git history, up to commit `5cddc94`.

<a id="adr-0027"></a>

## ADR-0027: Keep Electron on a supported version

- **Status:** Accepted
- **Date:** 2026-12-31

### Context

The app shipped with Electron 31, which no longer receives security fixes. Electron only maintains its latest major versions, and each one can drop old macOS versions.

### Decision

- The app uses Electron 45 and electron-builder 26. Electron stays pinned to an exact version ([ADR-0017](#adr-0017)) and moves to a maintained major version before a release.
- **macOS 13 Ventura** is the minimum, the one Electron 45 requires. It is stated on the website and in the release notes.
- The updater refuses a version that the Mac can't open.
- An upgrade is checked by exporting every template before and after, and comparing the PDFs.
- Only the English, Spanish and Portuguese Chromium languages are packaged (`electronLanguages`).

### Consequences

- macOS 11 and 12 are no longer supported. Version 0.2.0 doesn't check the minimum macOS version before updating, so on those systems the new version has to be avoided by hand.
- Upgrades are smaller if done often.

<a id="adr-0028"></a>

## ADR-0028: Design tokens in a shared package

- **Status:** Accepted
- **Date:** 2026-12-31

### Context

The website uses the app's colors, typefaces and shadows, but kept its own copy under different names (`--plum` for `--accent`). A change had to be made twice, and nothing warned when the copies differed.

### Decision

- `packages/tokens` (`@cv-manager/tokens`) holds the tokens both apps use, in a single `tokens.css`. Both import it as a workspace dependency.
- The names are the app's, which describe the use and not the color: `--accent`, `--bg-window`, `--text-secondary`.
- Tokens that only one app uses stay in that app: `src/styles/tokens.css` on the desktop, `src/styles/global.css` on the website.
- It is plain CSS with no build step.
- A change to the package also deploys the website.

### Consequences

- A color changes in one place for both apps.
- CV templates are still independent: their colors belong to the CV ([ADR-0014](#adr-0014)).

<a id="adr-0029"></a>

## ADR-0029: Signed with Developer ID and notarized by Apple

- **Status:** Accepted
- **Date:** 2026-12-31

### Context

With an ad-hoc signature ([ADR-0003](#adr-0003)), macOS blocks the first launch and people have to allow the app in System Settings. There is now an Apple Developer account.

### Decision

- `release.yml` signs the app with a **Developer ID Application** certificate and electron-builder has Apple notarize it. The secrets are listed in [`project.md`](project.md#signing-secrets).
- Notarization uses an **App Store Connect API key**, not an Apple ID with an app-specific password: it isn't tied to a person's password and can be revoked on its own.
- A release that can't be signed or notarized fails. The workflow checks the secrets first, sets `forceCodeSigning`, and at the end checks the app inside the `.dmg` as Gatekeeper would.
- `CSC_FOR_PULL_REQUEST` is on because the workflow starts when the release pull request is merged, and electron-builder doesn't sign on that event by default. The job only runs for merged `release/v*` branches or by hand.
- The app uses the hardened runtime with a single entitlement, `allow-jit`, which V8 needs (`build/entitlements.mac.plist`).
- The updater ([ADR-0025](#adr-0025)) stays. An app signed with Developer ID only accepts a new version from the same Apple team, read from its own signature.
- Local builds use the certificate if the keychain has one, and an ad-hoc signature otherwise.

### Consequences

- The app opens without extra steps on any supported Mac.
- A tampered release is rejected by installed apps unless it is signed with the same team's certificate.
- The certificate's name and team are visible in the app's signature.
- Releases depend on Apple's notarization service and take a few minutes longer.
- Moving to another Apple team would break updates from the installed versions.
