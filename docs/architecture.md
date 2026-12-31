# Architecture

Two independent apps in one repository. They share the brand, through the design tokens in `packages/tokens` ([ADR-0028](decisions.md#adr-0028)), and the release link, but no other code.

```mermaid
flowchart LR
  subgraph Mac
    main["Main process<br/>electron/main.ts"]
    preload["Preload<br/>window.cvApi"]
    ui["React interface<br/>src/"]
    ui <--> preload <--> main
    main <--> files[(".cv and PDF files")]
  end
  gh["GitHub releases"]
  site["Website<br/>GitHub Pages"]
  main -- "looks for updates" --> gh
  site -- "download link" --> gh
```

## Desktop app

Electron, React 19, Vite 8 and TypeScript ([ADR-0001](decisions.md#adr-0001)). Paths are relative to `apps/desktop`.

### Processes

| Part | Responsibility |
| --- | --- |
| `electron/main.ts` | Window, menu, dialogs, reading and writing `.cv` files, PDF export |
| `electron/links.ts` | Which links may leave the app; nothing else loads in its window |
| `electron/updater.ts` | Finding, verifying and installing new versions ([ADR-0025](decisions.md#adr-0025)) |
| `electron/i18n.ts` | Strings for native menus and dialogs |
| `electron/preload.ts` | The only bridge: exposes `window.cvApi` |
| `shared/api.ts` | The types of `window.cvApi`, used by both sides |
| `src/` | The interface. It has no Node.js access |

Vite builds `src/` into `dist/`, and `electron/` into `dist-electron/`, which is what the packaged app runs.

The interface asks for anything from the system through `window.cvApi`. A new capability needs its type in `shared/api.ts`, a handler in `main.ts` and a method in `preload.ts`.

The window never leaves the app's own page: web and mail links open in the browser, and any other is ignored. The interface can only overwrite files the person opened or saved through macOS.

| IPC channels | Used for |
| --- | --- |
| `file:*` | Open and save `.cv` files, files opened from Finder, the unsaved-changes dialog |
| `pdf:*` | Export the PDF and show it in Finder |
| `update:*` | Update state and actions |
| `win:*`, `app:set-lang`, `menu` | Window title and closing, menu language, menu actions |

`window.cvApi` doesn't exist in a plain browser. The interface falls back to downloads and `window.print()`, which is handy during development.

### Interface

| Path | Contents |
| --- | --- |
| `src/App.tsx` | Toolbar, the three steps, menu actions |
| `src/state.tsx` | `CvProvider` / `useCv`: the CV and the operations on it |
| `src/cvFile.ts` | The `.cv` format: writing, reading older versions, detecting changes |
| `src/document.tsx` | `DocumentProvider` / `useDocument`: `.cv` files and unsaved changes |
| `src/i18n/` | `I18nProvider` / `useT`; `es.ts` is the base dictionary |
| `src/types.ts` | `CvData` and `AppState` |
| `src/cv.ts` | Empty values for new items, names derived from the data |
| `src/sample.ts` | Sample data in the three languages |
| `src/dates.ts` | Partial dates and their formats |
| `src/views/` | Template, Details (one file per section in `sections/`) and Export |
| `src/components/` | Cards, fields, date picker, rich text editor, dialogs |
| `src/templates/` | The ten templates, their registry (`registry.ts`) and the page that hosts them |
| `src/linkedin/` | LinkedIn PDF import |
| `src/styles/` | Interface styles, one file per area; `app.css` sets the order, starting with the shared tokens |

State lives in React Context, with no state library. The providers nest in this order: `CvProvider`, `I18nProvider`, `DocumentProvider`.

### Data model

`CvData` is the only model ([ADR-0006](decisions.md#adr-0006)). Two fields have special formats ([ADR-0024](decisions.md#adr-0024)):

- **Dates** are partial ISO text: `2021`, `2021-03` or `2021-03-15`. Each template picks a display style.
- **Descriptions** are Markdown. They are edited with Tiptap and displayed with `marked`, then sanitized with DOMPurify.

A `.cv` file is JSON with `format`, `version`, `savedAt` and `document` (template, colors, data, PDF name and CV language). The photo is embedded as a data URL ([ADR-0009](decisions.md#adr-0009)).

### Templates and PDF

```mermaid
flowchart LR
  data["CvData + colors"] --> page["CvPage"]
  page --> scaled["ScaledPage<br/>thumbnails and preview"]
  page --> print[".print-root<br/>hidden, real size"]
  print --> pdf["printToPDF<br/>one page"]
```

`CvPage` picks the template component and passes the colors as CSS variables. The same component feeds the thumbnails, the preview and the print copy, so they always match. On export, the app measures the print copy, sets the page to 612 pt by its height and calls `printToPDF` ([ADR-0007](decisions.md#adr-0007)).

[ADR-0014](decisions.md#adr-0014) lists the steps to add a template.

### LinkedIn import

`extract.ts` reads text and positions from the PDF with pdf.js, loaded only when needed. `parse.ts` turns them into `CvData` by recognizing headings in three languages. It all happens on the Mac ([ADR-0011](decisions.md#adr-0011)).

### Updates

The updater compares the latest GitHub release with the installed version, downloads the `.dmg`, checks it and replaces the app when it quits. A signed app only accepts a version signed by the same Apple team ([ADR-0029](decisions.md#adr-0029)).

## Website

Astro 7 with static output ([ADR-0018](decisions.md#adr-0018)). Paths are relative to `apps/website`.

| Path | Contents |
| --- | --- |
| `src/pages/index.astro` | The only page: the landing, once per language |
| `src/layouts/Layout.astro` | `<head>`, language script, scroll animations |
| `src/components/Landing.astro` | Composes the sections |
| `src/components/Icon.astro` | Phosphor icons, embedded as SVG during the build |
| `src/i18n/ui.ts` | Strings, section anchors and download links |
| `src/i18n/sample.ts` | Sample CV texts shown on the page |
| `src/assets/` | CV images exported from the desktop app, per language |

The page contains the three languages and CSS shows one. An inline script picks it before the first paint: saved choice, then browser language, then English ([ADR-0020](decisions.md#adr-0020)).

## What must stay in sync

| When this changes | Also update |
| --- | --- |
| A template's look or the sample data | The images in `apps/website/src/assets/` and the texts in `src/i18n/sample.ts` |
| The installer name | `apps/desktop/package.json`, `release.yml`, `updater.ts` and `ui.ts` on the website |
| Design tokens (`packages/tokens`, used by both apps) | [`design.md`](design.md) |
| `CvData` | The form, the LinkedIn import, opening older `.cv` files and every template |
