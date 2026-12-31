# CV Manager

Monorepo for **CV Manager**, a macOS app that builds a designed CV from templates and exports it as a
single-page PDF, and the website that promotes it and lets people download it.

Managed with [Turborepo](https://turbo.build) and [pnpm workspaces](https://pnpm.io/workspaces).

## Apps

| App | Path | Stack | Description |
| --- | --- | --- | --- |
| Desktop | [`apps/desktop`](apps/desktop) | Electron, React, Vite, TypeScript | The macOS app. See its [README](apps/desktop/README.md). |
| Website | [`apps/website`](apps/website) | Astro | Promotional site with the download link. See its [README](apps/website/README.md). |
| Tokens | [`packages/tokens`](packages/tokens) | CSS | Colors, typefaces and shadows shared by both. |

## Requirements

- Node.js 24 or later (`.nvmrc` pins 24: `nvm use` or `fnm use`)
- pnpm 11.10 or later (`corepack enable` activates the version pinned in `package.json`)
- macOS to run or package the desktop app

`pnpm install` fails with an older Node.js or pnpm.

## Getting started

```bash
pnpm install         # installs every app
pnpm dev:desktop     # desktop app in development mode
pnpm dev:website     # website at http://localhost:4321
```

## Scripts (run from the root)

| Script | What it does |
| --- | --- |
| `pnpm dev` | Runs every app in development mode |
| `pnpm dev:desktop` / `pnpm dev:website` | Runs one app |
| `pnpm build` | Builds every app (`apps/*/dist`) |
| `pnpm lint` | ESLint in every app |
| `pnpm test` | Tests of the desktop app (Vitest) |
| `pnpm typecheck` | TypeScript (`tsc`, `astro check`) in every app |
| `pnpm dist:desktop` | Builds the macOS `.dmg` (`apps/desktop/release/`) |

Any app script can also be run with `pnpm --filter <package> <script>`, e.g.
`pnpm --filter @cv-manager/desktop reparar:electron`.

## Documentation

Everything is indexed in [`docs/`](docs/README.md):

- [Context](docs/context.md): the product, its users, principles and limits.
- [Project](docs/project.md): repository layout, workflow, checks, releases and website deployment.
- [Architecture](docs/architecture.md): how both apps are built.
- [Design](docs/design.md): the design system and the CV templates.
- [Decisions](docs/decisions.md): why things are the way they are. Read the related one before changing something it covers.

## License

[MIT](LICENSE)
