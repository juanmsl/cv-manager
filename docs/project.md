# Project

How the repository is organized and how work gets from a branch to users.

## Repository layout

```
apps/
  desktop/          Electron app (@cv-manager/desktop)
    electron/       main process, preload, updater, native strings
    shared/         types shared by the interface and the main process
    src/            React interface and CV templates
    scripts/        Electron install, development launcher, fallback ad-hoc signing
    build/          app and document icons
    cv-templates/   reference mockups of the templates
    docs/           product brief
  website/          Astro site (@cv-manager/website)
    src/            page, sections, strings and images
    docs/           product brief
packages/
  tokens/           design tokens shared by both apps (@cv-manager/tokens)
docs/               project documentation (see README.md)
.github/workflows/  checks, releases and website deployment
```

`.impeccable/` in each app holds the design tool's files. `Claude outputs/` holds working files and is ignored by git.

## Tools

| Tool | Version | Set in |
| --- | --- | --- |
| Node.js | 24 | `.nvmrc`, `engines` |
| pnpm | 11.10.0 | `packageManager`, `engines` |
| Turborepo | 2 | root `package.json`, `turbo.json` |

`pnpm install` fails with older versions of Node.js or pnpm ([ADR-0023](decisions.md#adr-0023)). `pnpm-workspace.yaml` holds the pnpm settings, including `allowBuilds`: a new dependency with install scripts must be listed there. Use pnpm only.

## Commands

Run from the root.

| Command | What it does |
| --- | --- |
| `pnpm install` | Installs every app |
| `pnpm dev:desktop` / `pnpm dev:website` | Runs one app in development mode (`pnpm dev` runs both) |
| `pnpm lint` | ESLint in every app; warnings fail |
| `pnpm typecheck` | `tsc` and `astro check` |
| `pnpm test` | Tests of the desktop app |
| `pnpm build` | Builds every app into `apps/*/dist` |
| `pnpm dist:desktop` | Builds the `.dmg` into `apps/desktop/release/` (macOS) |
| `pnpm --filter @cv-manager/desktop reparar:electron` | Reinstalls a broken Electron binary |

Tests use Vitest and sit next to the code they check (`*.test.ts`). They cover dates, `.cv` files, the LinkedIn parser and the rules of the main process.

## Working on a change

1. Branch off `main`: `feat/…`, `fix/…` or `chore/…`. One branch and one pull request per piece of work.
2. Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and a build of what changed.
3. Update the documentation the change affects.
4. Commit with [Conventional Commits](https://www.conventionalcommits.org), with a scope when it helps: `feat(desktop): …`. Explain the why in the body.
5. Open the pull request. Nothing is pushed straight to `main`.

Code, comments, commits and documentation are in English. Text for users is written in Spanish first, then translated to English and Portuguese in the same change.

## Checks on pull requests

`lint-typecheck-build.yml` runs on every pull request: it installs dependencies without the Electron binary, then runs lint, type check, tests and build. All must pass before merging ([ADR-0016](decisions.md#adr-0016)).

## Releasing the desktop app

Only the desktop app is versioned ([ADR-0021](decisions.md#adr-0021)).

1. **Actions → Prepare release → Run workflow** (on `main`), choosing `patch`, `minor` or `major`. It bumps `apps/desktop/package.json`, adds the changes since the last release to `CHANGELOG.md` and opens the pull request `release: vX.Y.Z`.
2. Review that pull request, editing the changelog there if needed, and merge it. `release.yml` builds the `.dmg` on an Apple Silicon runner, signs it and has Apple notarize it, tags the merge commit `vX.Y.Z` and publishes the GitHub release.

Running **Release** by hand builds the `.dmg` and attaches it to the run without publishing. Check **Publish the release** (from `main`) to also create the tag and the release, for example when the run after the merge failed.

The installer is always named `CV-Manager-macOS-arm64.dmg`: the website links to it and the app's updater looks for it.

One-time setup:

- Enable **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests**.
- Checks don't run on pull requests opened with the default token. To run them on the release pull request, add a `RELEASE_TOKEN` secret: a fine-grained personal access token for this repository with *Contents* and *Pull requests* read and write.

### Signing secrets

`release.yml` needs these secrets (**Settings → Secrets and variables → Actions**) and stops at the start if one is missing ([ADR-0029](decisions.md#adr-0029)):

| Secret | Value |
| --- | --- |
| `CSC_LINK` | The *Developer ID Application* certificate and its private key, exported as `.p12` and encoded in base64 |
| `CSC_KEY_PASSWORD` | The password chosen when exporting the `.p12` |
| `APPLE_API_KEY_P8` | Contents of the App Store Connect API key (`AuthKey_….p8`) |
| `APPLE_API_KEY_ID` | Key ID of that key |
| `APPLE_API_ISSUER` | Issuer ID, shown above the list of team keys |

- **Certificate:** in Keychain Access → **My Certificates**, export *Developer ID Application* as `.p12`.
- **API key:** in App Store Connect → **Users and Access → Integrations → App Store Connect API → Team Keys**, create one with the *Developer* role. The `.p8` can only be downloaded once.

Set them with the GitHub CLI, so the values don't stay in the shell history:

```bash
base64 -i certificate.p12 | gh secret set CSC_LINK
gh secret set CSC_KEY_PASSWORD
gh secret set APPLE_API_KEY_P8 < AuthKey_XXXXXXXXXX.p8
gh secret set APPLE_API_KEY_ID
gh secret set APPLE_API_ISSUER
```

To test them, run **Release** by hand without **Publish the release**. When the certificate expires, create a new one for the same team and replace the first two; apps already published keep working.

## Deploying the website

`deploy-website.yml` publishes the site to GitHub Pages on pushes to `main` that change the website, and by hand from the Actions tab ([ADR-0022](decisions.md#adr-0022)).

One-time setup:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. DNS of `juanmsl.com`: a `CNAME` record `cv-manager` pointing to `juanmsl.github.io`.
3. **Settings → Pages → Custom domain:** `cv-manager.juanmsl.com`, then enable **Enforce HTTPS** once the certificate is issued.
