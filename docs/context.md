# Context

What CV Manager is and the limits it works within. The full product briefs are per app: [desktop](../apps/desktop/docs/PRODUCT.md) and [website](../apps/website/docs/PRODUCT.md).

## The product

CV Manager is a free macOS app that builds a designed CV and exports it as a single-page PDF. You enter your data once, in cards, and any of the ten templates can display it. Switching templates never loses content.

The website, https://cv-manager.juanmsl.com, explains the app and offers the download.

## Who it is for

- **People who need a CV** and want a polished result without using a layout tool. They speak Spanish, English or Portuguese.
- **Developers** who find the repository on GitHub, as a secondary audience of the website.

Success means going from opening the app to a PDF ready to send in minutes, and being able to update it later.

## Principles

1. **The CV is the hero.** The app's interface stays out of its way.
2. **Enter once, reuse everywhere.** A template is a view of the data.
3. **What you see is what exports.** The preview and the PDF are the same page.
4. **Behave like a good Mac app.** Native conventions over invented ones.
5. **Private by default.** CV data stays on the Mac, and only in files the user saves.
6. **Be honest about the download.** Requirements and the first-launch step are stated openly.

## Limits

| Limit | Decision |
| --- | --- |
| macOS on Apple Silicon only | [ADR-0021](decisions.md#adr-0021) |
| Signed ad hoc, not notarized: the first launch must be allowed by hand | [ADR-0003](decisions.md#adr-0003) |
| The PDF is always one page, Letter width, growing downward | [ADR-0007](decisions.md#adr-0007) |
| Nothing is saved automatically; every launch starts clean | [ADR-0008](decisions.md#adr-0008) |
| One data model shared by every template | [ADR-0006](decisions.md#adr-0006) |
| Spanish, English and Portuguese | [ADR-0010](decisions.md#adr-0010), [ADR-0020](decisions.md#adr-0020) |
| The app works offline; it only contacts GitHub, to look for updates | [ADR-0025](decisions.md#adr-0025) |
| No real personal data in the repository: samples use the fictional Jhon Doe | [ADR-0013](decisions.md#adr-0013) |

## Vocabulary

| Term | Meaning |
| --- | --- |
| **Template** | A CV design. Its id is a Spanish word (`columna`, `sereno`…) used in code and in `.cv` files |
| **Card** | An editable block of data in the Details step, such as one job |
| **Step** | One of the three views: Template, Details, Export |
| **`.cv` file** | A saved CV: readable JSON with the data, template, colors and CV language |
| **Sample data** | The Jhon Doe profile the app opens with |
| **App language / CV language** | The language of the interface, and that of the printed section titles. They are independent |
| **Desk** | The darker surface the CV page rests on in the preview |

## Open questions

- **License:** the website presents the app as open source, but the repository has no `LICENSE` file yet.
- **Donations:** planned; the provider is undecided ([ADR-0018](decisions.md#adr-0018)).
- **Dark appearance:** needs its own design pass ([design](design.md#open-items)).
