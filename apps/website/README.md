# CV Manager — website

`apps/website` in the monorepo. The public site that presents CV Manager and links to the macOS
download. Built with [Astro](https://astro.build) as a static site (see [ADR-0018](../../docs/decisions.md#adr-0018)).

Published at https://cv-manager.juanmsl.com (see
[`docs/project.md`](../../docs/project.md#deploying-the-website)). The structure and the design are described
in [`docs/architecture.md`](../../docs/architecture.md#website) and
[`docs/design.md`](../../docs/design.md#website).

## Scripts

From the repository root (`pnpm dev:website`) or from this folder:

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server at http://localhost:4321 |
| `pnpm build` | Static build in `dist/` |
| `pnpm preview` | Serves the build locally |
| `pnpm typecheck` | `astro check` |
| `pnpm lint` | ESLint (`eslint-plugin-astro`, `typescript-eslint`) |

## Structure

- `src/pages/index.astro`: the only page, with the three languages.
- `src/layouts/`: page head, language selection and scroll animations.
- `src/components/`: the sections of the landing page.
- `src/i18n/`: strings (`ui.ts`) and sample CV texts (`sample.ts`).
- `src/assets/`: CV images exported from the desktop app.
- `public/`: static files served as they are (the favicon is the app icon).

The download button links to the installer of the latest GitHub release (`DOWNLOAD_URL` in
`src/i18n/ui.ts`).
