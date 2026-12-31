# Documentation

Everything about CV Manager, by topic. Start with the context, then open what your task touches.

| Document | Read it to know |
| --- | --- |
| [Context](context.md) | What the product is, who it is for, its principles and limits, and the vocabulary |
| [Project](project.md) | How the repository is organized and how to work on it: tools, commands, checks, releases, deployment |
| [Architecture](architecture.md) | How the desktop app and the website are built, and how data moves through them |
| [Design](design.md) | The design system: colors, type, components, layout and CV templates |
| [Decisions](decisions.md) | Why things are the way they are (ADR-0000 onwards) |

## Per app

| Document | Covers |
| --- | --- |
| [Desktop README](../apps/desktop/README.md) | Running, packaging and using the macOS app |
| [Desktop product brief](../apps/desktop/docs/PRODUCT.md) | Product definition of the app |
| [Website README](../apps/website/README.md) | Running and structuring the website |
| [Website product brief](../apps/website/docs/PRODUCT.md) | Product definition of the website |

## Elsewhere in the repository

- [`README.md`](../README.md): overview and quick start.
- [`LICENSE`](../LICENSE): MIT.
- [`CHANGELOG.md`](../CHANGELOG.md): what changed in each version of the desktop app.
- [`.claude/CLAUDE.md`](../.claude/CLAUDE.md): working agreements for AI assistants.
- [`.github/release-notes.md`](../.github/release-notes.md): download and first-launch steps added to every release.

## Keeping it current

Each fact has one home and the other documents link to it. Update the document in the same pull request as the change it describes. A new decision goes in [`decisions.md`](decisions.md), which explains how to add it.
