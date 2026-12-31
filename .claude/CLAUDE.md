# CV Manager

Turborepo + pnpm monorepo with two apps and a shared package:

- `apps/desktop` (`@cv-manager/desktop`): the macOS app, Electron + React + Vite + TypeScript. It builds a CV from data cards and interchangeable templates and exports it as a single-page PDF.
- `apps/website` (`@cv-manager/website`): the Astro landing page, published with GitHub Pages at https://cv-manager.juanmsl.com.
- `packages/tokens` (`@cv-manager/tokens`): the design tokens (CSS variables) both apps import (ADR-0028).

Documentation is indexed in `docs/README.md`: `context.md` (product), `project.md` (workflow, releases), `architecture.md`, `design.md` and `decisions.md` (every ADR, one section each: search for `ADR-NNNN`). Each app also has a README. Read the related ADR before changing something it covers.

## Working agreements

- **Read this file before working in the repo.** It does not load by itself in every environment (for example, cloud sessions that reach the repo through a linked computer), so open it first.
- Answer Juan in Spanish. Code, comments, docs, ADRs, READMEs, commit messages and PRs are in English. What end users see is written in Spanish first: `src/i18n/es.ts` is the base, and `en.ts` and `pt.ts` (and the website's `src/i18n/ui.ts`) get the same strings translated.
- One branch and one PR per piece of work: branch off `main` (`feat/…`, `fix/…`, `chore/…`), keep all of the work on it, and don't split it into several PRs.
- When the work is done and checked (`pnpm lint`, `pnpm typecheck`, `pnpm test`, and a build of what changed), commit, push and open the PR without asking. Juan reviews and merges; never merge, and never push to `main`.
  - `git push -u origin <branch>`
  - `gh pr create --base main --title "<conventional commit title>" --body-file <file>`. Keep PR bodies in `Claude outputs/` (git-ignored).
  - If this environment can't push or reach GitHub, say so and give Juan those exact commands to run.
- Commit messages follow Conventional Commits with a scope when it helps: `feat(desktop): …`, `feat(website): …`, `fix(ci): …`, `chore: …`. Explain the why in the body.
- A new decision gets a new ADR: a section at the end of `docs/decisions.md` with the next free number, plus its row in the index (ADR-0026). Update the affected document in `docs/` and the READMEs when behavior, structure or setup changes.
- Never commit real personal data. Sample data and placeholders use the fictional profile **Jhon Doe** with `example.com` addresses (ADR-0013).

## Toolchain

- Node.js 24 (`.nvmrc`) and pnpm 11.10.0 (`packageManager`). `engines` plus `engineStrict` make `pnpm install` fail with older versions (ADR-0023).
- `pnpm-workspace.yaml`: `nodeLinker: hoisted` (electron-builder needs a flat `node_modules`), and `allowBuilds` lists the dependencies allowed to run install scripts. pnpm 11 fails on a dependency with scripts that isn't listed.
- Use pnpm only, never npm or yarn.

## Commands (from the root)

```bash
pnpm install
pnpm dev:desktop        # desktop app in development mode (macOS)
pnpm dev:website        # website at http://localhost:4321
pnpm lint               # ESLint, --max-warnings 0, every app
pnpm typecheck          # tsc / astro check, every app
pnpm test               # Vitest, desktop app
pnpm build              # every app
pnpm dist:desktop       # .dmg in apps/desktop/release/ (macOS)
pnpm --filter @cv-manager/desktop reparar:electron   # reinstall a broken Electron binary
```

Run `pnpm lint` and `pnpm typecheck` before saying a change is done (see Working agreements). CI (`lint-typecheck-build.yml`) runs lint, type check, tests and build on every pull request.

## Desktop app (`apps/desktop`)

- `electron/`: main process (`main.ts`: window, menu, `.cv` files, PDF export with `printToPDF`), `preload.ts` (`window.cvApi`), `updater.ts` (in-app updates from GitHub releases, ADR-0025), `i18n.ts` (native menu and dialog strings). `shared/api.ts` holds the types of `window.cvApi`. It is built into `dist-electron/`; restart `pnpm dev:desktop` after editing it.
- `src/views/`: the three steps, Template (`TemplateSelector`), Details (`Editor` + `sections`) and Export.
- `src/templates/`: the ten templates, measured in pt so the preview matches the PDF. They all read the same `CvData` (`src/types.ts`, ADR-0006). They are declared in `src/templates/registry.ts`. Reference mockups are in `cv-templates/`.
- The PDF is always one page: Letter width, growing downward when needed (ADR-0007).
- Dates are partial ISO strings (year, year-month or full date). Each template formats them with `src/dates.ts`. Descriptions are Markdown edited with Tiptap (`RichField`) and rendered with `<Rich>` (marked + DOMPurify) (ADR-0024).
- i18n: `src/i18n/es.ts` is the base. `en.ts` and `pt.ts` must have the same keys. The default and fallback language is English (ADR-0010).
- No autosave: every launch starts clean, and data only persists in `.cv` files the user saves (ADR-0008, ADR-0009).
- Design system: `docs/design.md` at the repository root (plum accent, Josefin Sans), shared with the website. Product brief: `apps/desktop/docs/PRODUCT.md`.
- Releases are signed with Developer ID and notarized by Apple in `release.yml` (ADR-0029; secrets in `docs/project.md`). Without a certificate, a local build is ad-hoc signed. The installer is always named `CV-Manager-macOS-arm64.dmg`, because the website links to `releases/latest/download/CV-Manager-macOS-arm64.dmg`.

## Website (`apps/website`)

- One page with the three languages (es, en, pt) in `[data-lang]` blocks. An inline script picks the language from localStorage (`cv-manager:lang`), then the browser, then English. There are no language URLs (ADR-0020).
- `src/components/Landing.astro` composes the sections. Strings are in `src/i18n/ui.ts`, and the sample CV data in `src/i18n/sample.ts`.
- Scroll animations use `[data-reveal]` and respect `prefers-reduced-motion`.

## Releases and CI (`.github/workflows/`)

- `prepare-release.yml` (manual, patch/minor/major): bumps `apps/desktop/package.json`, writes `CHANGELOG.md` and opens the `release: vX.Y.Z` PR from `release/vX.Y.Z`.
- `release.yml`: when that PR is merged, it builds the `.dmg` on `macos-15` (Apple Silicon), tags the merge commit and publishes the GitHub release. A manual run only builds, unless **publish** is checked on `main` (ADR-0021).
- `deploy-website.yml`: deploys the website on pushes to `main` that touch `apps/website` or `packages/tokens`.
- Every workflow sets up Node from `.nvmrc` through `pnpm/setup@v3` with `node-version-file`. Don't rely on the runner's own Node.js.
