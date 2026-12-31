# CV Manager — desktop app

`apps/desktop` in the monorepo. A macOS desktop app that builds your CV from a template and exports it as a PDF.
Built with Electron + React + Vite, following the design approved in Figma
(https://www.figma.com/design/q1QwAG3r9TZonK53v5IXFv).

## Requirements

- macOS 13 Ventura or later on Apple Silicon
- Node.js 24 or later (check with `node -v`; install from https://nodejs.org)
- pnpm 11.10 or later (`corepack enable` activates the version pinned in `package.json`)

## Getting started

From the repository root:

```bash
pnpm install       # first time only (installs every app in the monorepo)
pnpm dev:desktop   # runs the app in development mode (reloads on save)
```

Or from this folder (`apps/desktop`): `pnpm dev`. Every script below can be run from this folder, or
from the root with `pnpm --filter @cv-manager/desktop <script>`.

`pnpm install` and `pnpm dev` check that Electron is installed correctly and repair it if needed
(`scripts/instalar-electron.mjs`, which unzips with macOS `ditto` and re-signs it ad-hoc). To force a
clean reinstall: `pnpm reparar:electron`.

Other scripts: `pnpm lint` (ESLint), `pnpm typecheck` (TypeScript) and `pnpm build` (Vite production build).
CI runs lint, type check and build for every app (see [`docs/project.md`](../../docs/project.md#checks-on-pull-requests)).

## Building the app (Dock / Applications)

```bash
pnpm dist            # from apps/desktop, or `pnpm dist:desktop` from the root
```

Creates a `.dmg` installer in `apps/desktop/release/`. Open it and drag **CV Manager** to Applications.

The app is signed ad-hoc (no Apple certificate), which is enough to use it on your own Mac.
If macOS says it can't verify the app is free of malware:

1. Try to open it once and dismiss the warning.
2. Go to **System Settings → Privacy & Security**, scroll to the message about
   “CV Manager” and click **Open Anyway**.

Or, from Terminal (removes the quarantine flag):

```bash
xattr -dr com.apple.quarantine "/Applications/CV Manager.app"
```

### Published releases

Releases on GitHub are prepared and built by GitHub Actions: *Prepare release* bumps the version and
opens a release pull request; merging it builds the `.dmg` and publishes the release (see
[`docs/project.md`](../../docs/project.md#releasing-the-desktop-app)). They use the same ad-hoc signature, so the first launch needs
the same **Open Anyway** step.

### Updates

The app checks GitHub for a new release when it opens (and every 6 hours while open). A notice
offers to **download and install** it; it is replaced when you quit, or right away with **Restart
and update**. Use **CV Manager → Check for Updates…** to check on demand, and **Update
Automatically** to download and install new versions without asking. See [ADR-0025](../../docs/decisions.md#adr-0025).

### Distributing it to other people

Opening without warnings on any Mac requires an Apple Developer Program account, a
**Developer ID Application** certificate and notarizing the app with Apple. Once you have them,
remove `"identity": null` and `afterPack` from `package.json` and set the electron-builder
environment variables (`CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`,
`APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`). See [ADR-0003](../../docs/decisions.md#adr-0003).

## How it works

Three steps — **Template**, **Details** and **Export** — with a live preview. Every template reads
the same data, so switching templates never loses content. The exported PDF is always a **single
page**: Letter width, at least Letter height, growing downward when the content needs it.

There are ten templates (`src/templates/`), based on the mockups in `cv-templates/`.

Dates are chosen with a picker (year, year and month, or a full date) and each template formats them
its own way. Descriptions are written with formatting, Notion-style: `**bold**`, `*italic*`, `- ` for a
list, or select text to use the toolbar. See [ADR-0024](../../docs/decisions.md#adr-0024).

In **Photo and name**, the **No photo** checkbox hides the photo in every template, even if one is
loaded (the photo is kept, so it comes back when the box is unchecked).

## Shortcuts

| Shortcut | Action |
| --- | --- |
| ⌘1 / ⌘2 / ⌘3 | Go to Template / Details / Export |
| ⌘O | Open a .cv file |
| ⌘S / ⇧⌘S | Save / Save As… |
| ⌘I | Import from LinkedIn |
| ⌘E | Export PDF |

## Import from LinkedIn

In **Details**, **Import from LinkedIn** (or ⌘I) opens a dialog that explains how to download your
profile as a PDF (**More → Save to PDF** on your LinkedIn profile) and lets you upload it right there.
The PDF is read on your Mac with pdf.js (`src/linkedin/`); you see a summary of what was found and,
after confirming, it replaces the CV data (photo, template and colors are kept). Works with
LinkedIn profiles in Spanish, English and Portuguese.

Below it are **Restore sample** (back to the sample data) and **Clear all**; both ask for confirmation.

## .cv files

**Save as .cv file** (⌘S) stores the whole CV (data, photo, template, colors and CV language) in a
`.cv` file wherever you want. It's readable JSON.

- Double-clicking a `.cv` in Finder opens CV Manager with that CV (dropping it on the Dock icon and
  **File → Open Recent** also work).
- The file name shows in the toolbar; with unsaved changes it says “Edited” and the window's red
  button shows a dot.
- Opening another `.cv` with unsaved changes asks whether to save them first.
- Double-click works with the installed app (`pnpm dist`), not with `pnpm dev`, because macOS
  registers the extension when the app is installed.
- `.cv` files have their own icon in Finder (a page with the app icon and a “CV” label). If they
  still show a generic icon after installing, open the app once from Applications; if it still
  doesn't change, relaunch Finder (⌥ + right-click its Dock icon → Relaunch).
- Icons live in `build/`: `icon.*` (app) and `cv-document.*` (.cv files). The `.svg` files are the
  source; macOS uses the `.icns` files.

## Languages

The app UI is available in **Spanish, English and Portuguese** (`src/i18n/`).

- **App language:** always starts in the system language (the first of your preferred languages
  that is Spanish, English or Portuguese; if none is, it opens in English). Change it anytime from the **Template** step (selector at the top right)
  or **View → Language**; the change lasts until the app closes.
- **CV language:** **Export → CV language** sets the printed section titles
  (Perfil/Profile/Perfil, Experiencia/Experience/Experiência…). It's saved in the `.cv` file and
  follows the app language by default, so you can use the app in Spanish and produce an English CV.
- Your own content (titles, descriptions…) is never translated.
- To add or fix strings: `src/i18n/es.ts` is the base; `en.ts` and `pt.ts` must have the same keys
  (TypeScript flags any missing one). Native menu and dialog strings are in `electron/i18n.ts`.

## Where your data is stored

Nowhere, unless you save it: every launch starts from scratch, on the template selector, with the
sample data and no file loaded. To keep a CV, save it as a `.cv` file (⌘S). If you close the window
or quit (⌘Q) with unsaved changes, the app asks whether to save them.

The language isn't remembered either: it always starts in the system language. On launch the app
deletes what earlier versions stored (`cv.json`, `prefs.json`) and any data in the embedded browser
(localStorage, sessionStorage, IndexedDB). The only setting it keeps is **Update Automatically**.
Your CV never leaves your Mac; the app only contacts GitHub, to look for updates.

## Project structure

- `electron/` — native window, menu, `.cv` files and PDF export (`printToPDF`).
- `shared/` — types shared by the interface and the main process.
- `src/views/` — the three views: template selector, details (cards) and export.
- `src/templates/` — the CV templates (measured in pt, identical to the PDF), declared in `registry.ts`.
- `src/styles/` — app tokens and styles (Boutique Minimalist, plum accent), one file per area; `app.css` sets their order.
- `cv-templates/` — reference mockups for the templates.
- `build/` — app and document icons used for packaging.
- `docs/PRODUCT.md` — product context.
- `.impeccable/` — design-tool configuration for this app.

The design system, the architecture and the decisions (ADRs) are in the repository's [`docs/`](../../docs/README.md).

## Roadmap

- Dark appearance (needs its own design pass).
