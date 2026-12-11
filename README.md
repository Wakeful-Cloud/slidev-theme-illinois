# Illinois Slidev Theme

[![NPM](https://img.shields.io/npm/v/@wakeful-cloud/slidev-theme-illinois?color=3AB9D4&logo=npm&label=NPM)](https://www.npmjs.com/package/@wakeful-cloud/slidev-theme-illinois)
[![Release Status](https://img.shields.io/github/actions/workflow/status/wakeful-cloud/slidev-theme-illinois/release.yml?logo=github&label=Release)](https://github.com/wakeful-cloud/slidev-theme-illinois/actions/workflows/release.yml)
[![Deploy Status](https://img.shields.io/github/actions/workflow/status/wakeful-cloud/slidev-theme-illinois/deploy.yml?logo=github&label=Deploy)](https://github.com/wakeful-cloud/slidev-theme-illinois/actions/workflows/deploy.yml)

A [Slidev](https://sli.dev) theme for the [University of Illinois Urbana-Champaign](https://illinois.edu):
four looks, 32 layouts (with mirrored variants), BibTeX citations in any CSL style, unit/co-author/sponsor branding and full
dark mode.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/cover-dark.png" />
  <img alt="Cover slide" src="./docs/screenshots/layouts/cover.png" width="640" />
</picture>

## Contents

- [Quick start](#quick-start)
- [Looks](#looks)
- [Options](#options)
- [Layouts](#layouts)
- [Components](#components)
- [Citations](#citations)
- [Slidev features](#slidev-features)
- [Contributing](#contributing)
- [License](#license)

## Quick start

Add the theme to your `slides.md` headmatter; Slidev offers to install it on start
([more about themes](https://sli.dev/guide/theme-addon#use-theme)):

```yaml
---
theme: "@wakeful-cloud/slidev-theme-illinois"
title: My talk
authors:
  - name: Jane Doe
    affiliation: Siebel School of Computing and Data Science
  - John Doe
date: December 2026
event: Conference 2026
themeConfig:
  bibliography: ./references.bib
  footer: My talk | Conference 2026
  look: classic
---
# Title of the talk

Optional subtitle
```

[`example.md`](./example.md) demonstrates most layouts, components and options.

Everything a deck is built from is treated as part of the deck: only use slides, option values,
bibliography files, citation styles and embedded pages from sources you trust.

## Looks

`look` switches typography, colors, surfaces, patterns and component styling at once. Set it in
`themeConfig` (or per slide); individual options still override it.

Every look is light in light mode. The dark `blue` and `orange` surfaces are opt-in: set
`surface: blue` on the slides that should stand out, or `titleSurface` / `sectionSurface` deck-wide.

| Look                | Character                                                                   |
| ------------------- | --------------------------------------------------------------------------- |
| `bold`              | Keynote style: heavy uppercase type, grid pattern, accent bars              |
| `classic` (default) | Montserrat headings, rounded corners, orange accents, line pattern          |
| `minimal`           | Monochrome Illini Blue, light Montserrat, hairlines instead of fills        |
| `swiss`             | International Typographic Style: heavy type at extreme scale, rules, blocks |

### `bold`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/bold/cover-dark.png" />
  <img alt="bold cover" src="./docs/screenshots/looks/bold/cover.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/bold/section-dark.png" />
  <img alt="bold section" src="./docs/screenshots/looks/bold/section.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/bold/content-dark.png" />
  <img alt="bold content slide" src="./docs/screenshots/looks/bold/content.png" width="640" />
</picture>

### `minimal`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/minimal/cover-dark.png" />
  <img alt="minimal cover" src="./docs/screenshots/looks/minimal/cover.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/minimal/section-dark.png" />
  <img alt="minimal section" src="./docs/screenshots/looks/minimal/section.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/minimal/content-dark.png" />
  <img alt="minimal content slide" src="./docs/screenshots/looks/minimal/content.png" width="640" />
</picture>

### `swiss`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/swiss/cover-dark.png" />
  <img alt="swiss cover" src="./docs/screenshots/looks/swiss/cover.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/swiss/section-dark.png" />
  <img alt="swiss section" src="./docs/screenshots/looks/swiss/section.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/looks/swiss/content-dark.png" />
  <img alt="swiss content slide" src="./docs/screenshots/looks/swiss/content.png" width="640" />
</picture>

### Fine-tuning

| Option           | Values                                      |
| ---------------- | ------------------------------------------- |
| `accent`         | `blue` (monochrome), `industrial`, `orange` |
| `corners`        | `rounded`, `square`                         |
| `density`        | `compact`, `regular` (default), `relaxed`   |
| `font`           | `brand` (default), `hyperlegible`           |
| `headingFont`    | `montserrat`, `source-sans`                 |
| `pattern`        | `dots`, `grid`, `lines`, `none`             |
| `sectionSurface` | surface of `section` and `appendix` slides  |
| `surface`        | surface of content slides                   |
| `titleSurface`   | surface of `cover` and `end` slides         |

Every option works deck-wide (`themeConfig`) and per slide.

**Surfaces and color schemes:** `surface` picks a slide's palette: `auto` (white / navy), `tint`
(pale blue-grey / Illini Blue), `blue`, `orange` or `image` (implied by a `background` image). The
color scheme only picks the light or dark version of `auto` and `tint`; `blue`, `orange` and
`image` are always dark. The scheme follows Slidev's dark-mode toggle, unless a slide sets
`colorSchema: dark` (or `light`), e.g. to switch the second half of a talk to dark.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/options/color-schemes-dark.png" />
  <img alt="Every surface in the light and dark color scheme" src="./docs/screenshots/options/color-schemes.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/options/color-scheme-override-dark.png" />
  <img alt="A slide whose color scheme differs from the deck's" src="./docs/screenshots/options/color-scheme-override.png" width="640" />
</picture>

## Options

Set these in `themeConfig`; options marked * also work in a slide's frontmatter.

| Option             | Values                                       | Description                                        |
| ------------------ | -------------------------------------------- | -------------------------------------------------- |
| `affiliations`     | names or `{logo, logoDark, name, url}`       | Institution logos on the cover                     |
| `bibliography`     | path(s)                                      | BibTeX or CSL-JSON file(s), relative to the slides |
| `chrome` *         | `full`, `minimal`, `none`                    | Footer: text and page number, page number, nothing |
| `citationFooter` * | boolean (default `true`)                     | List each slide's references at its bottom         |
| `citationLang`     | locale (default `en-US`)                     | Citation locale                                    |
| `citationStyle`    | style name or `.csl` path (default `ieee`)   | See [Citations](#citations)                        |
| `footer` *         | string                                       | Footer text                                        |
| `footerMark` *     | `block-i`, `none` (default), `wordmark`      | Illinois mark in the footer                        |
| `footerSponsors` * | boolean                                      | Sponsor logos in the footer                        |
| `markColor`        | `blue`, `orange` (default)                   | Illinois mark color on dark backgrounds            |
| `sponsors`         | names or `{logo, logoDark, name, note, url}` | Sponsors on the `end` slide and in the footer      |
| `unit`             | name or `{logo, logoDark, name, url}`        | Department or college shown on the cover           |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/options/footer-dark.png" />
  <img alt="Footer with the Illinois wordmark and sponsors" src="./docs/screenshots/options/footer.png" width="640" />
</picture>

A deck-wide `chrome` never shows more than a layout's default: cover and end slides have no footer,
section and canvas slides only the page number.

Slides also take `class` (extra classes; UnoCSS works) and `kicker` (a small label above the title).
Logos are your own images (e.g. `/logo.png` in `public/`); without `logoDark`, they get a white
plate on dark backgrounds. A unit `logo` should be the unit's official wordmark (it replaces the
Illinois wordmark on the cover); a unit given as text is shown apart from the Illinois mark, because
the [brand guidelines](https://brand.illinois.edu/visual-identity/wordmarks) forbid combining the
mark with a unit name. Links (`url` of authors, people and logos, and iframes) must be relative or use
`http`, `https` or `mailto`; other schemes such as `javascript:` are dropped.

Brand colors are UnoCSS utilities (`text-il-orange`, `bg-il-blue`, ...), as are the surface-aware
`text-accent`, `text-heading`, `text-muted`, `bg-panel` and `border-rule`; `il-lead` styles a
larger introductory paragraph and `il-small` small text. Mermaid diagrams follow the surface and
dark mode.

## Layouts

Asymmetric layouts come in mirrored pairs: `cover` puts the text on the left, `cover-right` on the
right (likewise `appendix`, `end`, `fact`, `quote`, `section`, `statement`, and the media layouts);
a `-right` layout takes the same options as its base layout. All layouts support light and dark
mode; Slidev's built-in layouts (`full`, `iframe`, `intro`, `none`, ...) also work.

Options go in the slide's frontmatter. Besides the options listed for each layout, every slide takes
`class`, `kicker` and the [look options](#fine-tuning) (`surface`, `density`, ...), plus `background`
(an image behind the slide, with a scrim). Value formats used below:

- **Ratio:** a share of the width, as `1/3`, `2:1`, `40%` or `0.4` (clamped to 15-85%).
- **CSS length:** e.g. `2rem`, `24px`.
- **Image:** a URL, or a path in your `public/` folder (`/photo.jpg`).

Images and videos placed directly in a `default` slide or a column (an `<img>` or `<video>` on its own
line) shrink to the height left below the text instead of overflowing the slide:

```md
# Demo

<video autoplay controls muted src="/demo.mp4" />
```

### `agenda`

Outline built from the deck's `section` slides; between sections, the upcoming one is highlighted.

| Option    | Values                                    | Default                                     |
| --------- | ----------------------------------------- | ------------------------------------------- |
| `current` | `false` (no highlight), or a 1-based item | the upcoming section, once one has passed   |
| `items`   | list of strings                           | the deck's `section` slides (see `section`) |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/agenda-dark.png" />
  <img alt="agenda" src="./docs/screenshots/layouts/agenda.png" width="640" />
</picture>

### `appendix`, `appendix-right`

Backup slides divider; later slides are numbered A1, A2, ..., and `section` slides after it are
neither numbered nor listed in the agenda. No options of its own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/appendix-dark.png" />
  <img alt="appendix" src="./docs/screenshots/layouts/appendix.png" width="640" />
</picture>

### `canvas`

Blank slide for [drag-and-drop](https://sli.dev/features/draggable) placement: wrap elements in
`<v-drag>`, double-click them in the dev server, and positions are saved to the markdown.

| Option   | Values  | Default | Description                     |
| -------- | ------- | ------- | ------------------------------- |
| `guides` | boolean | `false` | Dot grid to help align elements |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/canvas-dark.png" />
  <img alt="canvas" src="./docs/screenshots/layouts/canvas.png" width="640" />
</picture>

### `center`

Content centered on both axes. No options of its own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/center-dark.png" />
  <img alt="center" src="./docs/screenshots/layouts/center.png" width="640" />
</picture>

### `compare`

A vs. B: a header (the default slot) above two labelled panels (`::left::`, `::right::`).

| Option     | Values                              | Default | Description             |
| ---------- | ----------------------------------- | ------- | ----------------------- |
| `emphasis` | `left`, `none`, `right`             | `right` | Panel that is filled    |
| `labels`   | two strings, e.g. `[Before, After]` | none    | Labels above the panels |
| `ratio`    | ratio                               | `1/2`   | Share of the left panel |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/compare-dark.png" />
  <img alt="compare" src="./docs/screenshots/layouts/compare.png" width="640" />
</picture>

### `cover`, `cover-right`

Title slide with the Illinois wordmark (or your unit's official wordmark), authors, event and
affiliation logos: `# Title` and an optional subtitle paragraph. Usually set in the headmatter; the
unit and affiliations come from [`themeConfig`](#options).

| Option    | Values                                                    | Default                |
| --------- | --------------------------------------------------------- | ---------------------- |
| `authors` | names, or `{affiliation, email, name, url}` (or `author`) | none                   |
| `date`    | string                                                    | none                   |
| `event`   | string                                                    | none                   |
| `image`   | image, shown in a panel beside the text                   | none (pattern instead) |
| `mark`    | `block-i`, `formal`, `none`, `vertical`, `wordmark`       | `wordmark`             |
| `pattern` | `dots`, `grid`, `lines`, `none`                           | the look's             |
| `surface` | see [Fine-tuning](#fine-tuning)                           | `titleSurface`         |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/cover-dark.png" />
  <img alt="cover" src="./docs/screenshots/layouts/cover.png" width="640" />
</picture>

### `default`

Title and body. No options of its own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/default-dark.png" />
  <img alt="default" src="./docs/screenshots/layouts/default.png" width="640" />
</picture>

### `end`, `end-right`

Thanks / questions, with an optional QR code and sponsor logos.

| Option          | Values                                       | Default                 |
| --------------- | -------------------------------------------- | ----------------------- |
| `mark`          | as in `cover`                                | `wordmark`              |
| `pattern`       | as in `cover`                                | the look's              |
| `qr`            | URL or text to encode                        | none                    |
| `qrLabel`       | string                                       | `qr` without `https://` |
| `sponsors`      | names or `{logo, logoDark, name, note, url}` | `themeConfig.sponsors`  |
| `sponsorsLabel` | string                                       | `Supported by`          |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/end-dark.png" />
  <img alt="end" src="./docs/screenshots/layouts/end.png" width="640" />
</picture>

### `fact`, `fact-right`

Big numbers: `# 87%` and a label, or a row of `<Stat>`s. No options of its own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/fact-dark.png" />
  <img alt="fact" src="./docs/screenshots/layouts/fact.png" width="640" />
</picture>

### `figure`

One large chart, diagram or screenshot with a caption and source. The figure is the `image` option
or the content after the title (an image, Mermaid diagram, table, ...).

| Option    | Values                                             | Default |
| --------- | -------------------------------------------------- | ------- |
| `alt`     | description of `image`                             | empty   |
| `caption` | string (or the `::caption::` slot, which may cite) | none    |
| `image`   | image                                              | none    |
| `source`  | string, shown as a muted source line               | none    |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/figure-dark.png" />
  <img alt="figure" src="./docs/screenshots/layouts/figure.png" width="640" />
</picture>

### `grid`

Tiles: every top-level block after the title becomes a cell (wrap multi-part cells in a `<Card>` or
`<div>`). Titles, kickers, `.il-lead` paragraphs and `.il-span-all` elements span every column.

| Option    | Values           | Default    |
| --------- | ---------------- | ---------- |
| `columns` | positive integer | `3`        |
| `gap`     | CSS length       | the look's |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/grid-dark.png" />
  <img alt="grid" src="./docs/screenshots/layouts/grid.png" width="640" />
</picture>

### `image`

Full-bleed photo with overlaid text.

| Option     | Values                                                                         | Default       |
| ---------- | ------------------------------------------------------------------------------ | ------------- |
| `alt`      | description of the image                                                       | empty         |
| `caption`  | string (e.g. a photo credit)                                                   | none          |
| `fit`      | `contain`, `cover`                                                             | `cover`       |
| `image`    | image (or `background`)                                                        | none          |
| `position` | `bottom-left`, `bottom-right`, `center`, `top-left`, `top-right` (of the text) | `bottom-left` |
| `scrim`    | `full`, `gradient`, `none` (shade behind the text)                             | `gradient`    |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/image-dark.png" />
  <img alt="image" src="./docs/screenshots/layouts/image.png" width="640" />
</picture>

### `media-left`, `media-right`, `image-left`, `image-right`, `iframe-left`, `iframe-right`

Content beside media: `image`, `video`, `iframe` or anything in the `::media::` slot (the image and
iframe layouts are shortcuts). The side in the name is the side of the media.

| Option              | Values                                               | Default |
| ------------------- | ---------------------------------------------------- | ------- |
| `alt`               | description of the image (title of the iframe)       | empty   |
| `caption`           | string, over the bottom of the media                 | none    |
| `fit`               | `contain`, `cover`                                   | `cover` |
| `frame`             | `bleed` (edge to edge), `inset` (inside the margins) | `bleed` |
| `iframe` (or `url`) | `http(s)` URL of a page to embed                     | none    |
| `image`             | image                                                | none    |
| `mediaBackground`   | CSS color behind the media                           | none    |
| `ratio`             | ratio (share of the media)                           | `1/2`   |
| `video`             | video URL or path (plays muted, looped)              | none    |

Embedded pages from other sites are sandboxed: they can run scripts, submit forms, open links in
new tabs and play media, but they cannot navigate the deck away, show blocking dialogs or start
downloads, and they only learn the deck's origin (not its full address). Pages from the deck's own
site are not isolated from the deck. A page that needs more goes into the `::media::` slot as an
`<iframe>` of your own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/media-dark.png" />
  <img alt="media-left" src="./docs/screenshots/layouts/media.png" width="640" />
</picture>

### `people`

Speakers, team or collaborators.

| Option    | Values                                            | Default         |
| --------- | ------------------------------------------------- | --------------- |
| `columns` | positive integer                                  | people, up to 4 |
| `people`  | names, or `{affiliation, image, name, role, url}` | none            |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/people-dark.png" />
  <img alt="people" src="./docs/screenshots/layouts/people.png" width="640" />
</picture>

### `quote`, `quote-right`

Pull quote: the slide content is the quote.

| Option   | Values                                 | Default |
| -------- | -------------------------------------- | ------- |
| `author` | string (or the `::attribution::` slot) | none    |
| `role`   | string, shown after the author         | none    |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/quote-dark.png" />
  <img alt="quote" src="./docs/screenshots/layouts/quote.png" width="640" />
</picture>

### `references`

Bibliography (see [Citations](#citations)); takes the options of [`<Bibliography>`](#bibliography)
(`all`, `columns`, `fit`, `from`, `keys`, `to`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/references-dark.png" />
  <img alt="references" src="./docs/screenshots/layouts/references.png" width="640" />
</picture>

### `section`, `section-right`

Section divider, numbered automatically in agenda order (sections with `hideInToc: true` are not
counted and repeat the number of the section they are in).

| Option    | Values                                           | Default    |
| --------- | ------------------------------------------------ | ---------- |
| `number`  | `false` (hidden), or a number or text (`3`, `A`) | automatic  |
| `pattern` | as in `cover`                                    | the look's |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/section-dark.png" />
  <img alt="section" src="./docs/screenshots/layouts/section.png" width="640" />
</picture>

### `statement`, `statement-right`

One big idea; `*emphasis*` in the title is highlighted.

| Option  | Values   | Default                              |
| ------- | -------- | ------------------------------------ |
| `align` | `center` | left (right in the `-right` variant) |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/statement-dark.png" />
  <img alt="statement" src="./docs/screenshots/layouts/statement.png" width="640" />
</picture>

### `two-cols`, `two-cols-header`

Two columns (default slot or `::left::`, and `::right::`); in `two-cols-header`, the default slot is
a header above them.

| Option  | Values                                     | Default |
| ------- | ------------------------------------------ | ------- |
| `align` | `bottom`, `center`, `top` (of the columns) | `top`   |
| `ratio` | ratio (share of the left column)           | `1/2`   |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/two-cols-dark.png" />
  <img alt="two-cols, two-cols-header" src="./docs/screenshots/layouts/two-cols.png" width="640" />
</picture>

## Components

Props are written as attributes; bind non-string values with `:` (`:columns="2"`,
`:items="['a', 'b']"`).

### `<Bibliography>`

Reference list, usable on any slide (see [Citations](#citations)).

| Prop      | Values                                                | Default       |
| --------- | ----------------------------------------------------- | ------------- |
| `all`     | boolean: also list uncited entries                    | `false`       |
| `columns` | number                                                | `1`           |
| `fit`     | boolean: shrink the text to fit                       | `true`        |
| `from`    | 1-based number of the first entry                     | first         |
| `keys`    | cite keys (array, or separated by `,`, `;` or spaces) | cited entries |
| `to`      | 1-based number of the last entry (inclusive)          | last          |

### `<Callout>`, `<Steps>`

`<Callout type="tip" title="Heads up">...</Callout>`,
`<Steps :items="['Draft', 'Review']" :current="2" />`

| Prop (`<Callout>`) | Values                                            | Default         |
| ------------------ | ------------------------------------------------- | --------------- |
| `title`            | string (`""` hides the label)                     | the type's name |
| `type`             | `important`, `note`, `question`, `tip`, `warning` | `note`          |

| Prop (`<Steps>`) | Values                                             | Default |
| ---------------- | -------------------------------------------------- | ------- |
| `current`        | 1-based step to highlight (later steps are dimmed) | none    |
| `items`          | strings, or `{text, title}`                        | -       |
| `vertical`       | boolean                                            | `false` |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/components/callout-dark.png" />
  <img alt="<Callout>" src="./docs/screenshots/components/callout.png" width="640" />
</picture>

### `<Card>`

`<Card label="Label" title="Title" tone="accent">...</Card>`

| Prop    | Values                                                                   | Default |
| ------- | ------------------------------------------------------------------------ | ------- |
| `label` | string: small uppercase label above the title                            | none    |
| `title` | string                                                                   | none    |
| `tone`  | `accent` (accent rule on top), `outline`, `panel` (tinted fill), `plain` | `panel` |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/layouts/grid-dark.png" />
  <img alt="<Card>" src="./docs/screenshots/layouts/grid.png" width="640" />
</picture>

### `<Cite>`

In-text citation, counted like `[@key]`: `<Cite keys="smith2024" locator="p. 3" />`.

| Prop      | Values                                                | Default |
| --------- | ----------------------------------------------------- | ------- |
| `keys`    | cite keys (array, or separated by `,`, `;` or spaces) | -       |
| `locator` | string such as `p. 3` (single key only)               | none    |

### `<Frame>`, `<IllinoisLogo>`, `<QrCode>`

Image with rounded corners (or one large corner); official Illinois mark; QR code (always dark on
light, so phones can scan it in dark mode).

`<Frame src="/photo.jpg" aspect="4/3" />`, `<IllinoisLogo kind="wordmark" />`,
`<QrCode value="https://illinois.edu" />`

| Prop (`<Frame>`) | Values                                                     | Default     |
| ---------------- | ---------------------------------------------------------- | ----------- |
| `alt`            | string                                                     | empty       |
| `aspect`         | aspect ratio, e.g. `4/3`                                   | the image's |
| `caption`        | string                                                     | none        |
| `corner`         | `all`, `none`, or one large corner: `bl`, `br`, `tl`, `tr` | `all`       |
| `fit`            | `contain`, `cover`                                         | `cover`     |
| `height`         | CSS length                                                 | auto        |
| `src`            | image                                                      | -           |

| Prop (`<IllinoisLogo>`) | Values                                                    | Default   |
| ----------------------- | --------------------------------------------------------- | --------- |
| `height`                | CSS length (or size it with a class)                      | auto      |
| `kind`                  | `block-i`, `formal`, `vertical`, `wordmark`               | `block-i` |
| `variant`               | `auto` (matches the background), `blue`, `full`, `orange` | `auto`    |

| Prop (`<QrCode>`) | Values      | Default |
| ----------------- | ----------- | ------- |
| `size`            | CSS length  | `9rem`  |
| `value`           | URL or text | -       |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/components/frame-logo-qr-dark.png" />
  <img alt="<Frame>, <IllinoisLogo>, <QrCode>" src="./docs/screenshots/components/frame-logo-qr.png" width="640" />
</picture>

### `<MathMorph>`

Animated LaTeX, like Magic Move for code: each click morphs the equation into the next step.

`<MathMorph :steps="['(a + b)^2', 'a^2 + 2ab + b^2']" />`

| Prop       | Values                                    | Default |
| ---------- | ----------------------------------------- | ------- |
| `at`       | click of the first morph (`+1`, `3`, ...) | `+1`    |
| `display`  | boolean: display math (centered, larger)  | `true`  |
| `duration` | milliseconds                              | `700`   |
| `steps`    | LaTeX strings                             | -       |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/components/math-morph-dark.png" />
  <img alt="MathMorph" src="./docs/screenshots/components/math-morph.png" width="640" />
</picture>

### `<Stat>`

Key number with a label and note: `<Stat value="87%" label="passed" note="Fall 2026" />`.

| Prop     | Values                                         | Default |
| -------- | ---------------------------------------------- | ------- |
| `accent` | boolean: accent color (`false`: heading color) | `true`  |
| `label`  | string (or the default slot)                   | none    |
| `note`   | string: small source or context line           | none    |
| `value`  | number or short text                           | -       |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/components/stat-dark.png" />
  <img alt="<Stat>" src="./docs/screenshots/components/stat.png" width="640" />
</picture>

## Citations

Set `themeConfig.bibliography` and cite with [Pandoc syntax](https://pandoc.org/MANUAL.html#citation-syntax):

| Markdown                     | IEEE           | APA                                   |
| ---------------------------- | -------------- | ------------------------------------- |
| `[-@smith2024]`              | `[1]`          | `(2024)`                              |
| `[@smith2024, p. 12]`        | `[1, p. 12]`   | `(Smith et al., 2024, p. 12)`         |
| `[@smith2024]`               | `[1]`          | `(Smith et al., 2024)`                |
| `[see @smith2024; @doe2023]` | `[see 1], [2]` | `(see Smith et al., 2024; Doe, 2023)` |

- **Styles:** any ID from the [CSL style repository](https://github.com/citation-style-language/styles)
  (`ieee`, `apa`, `nature`, ...), the shortcuts `acm`, `chicago`, `harvard` and `mla`, or a `.csl`
  path. Numeric and author-date styles are supported (note styles are not). Styles and locales
  (`citationLang`, e.g. `de-DE`) are downloaded from a pinned commit of the CSL repositories on
  first use (so the first build needs network access) and cached in
  `node_modules/.cache/slidev-theme-illinois`.
- **Numbering** follows the order of first citation across the deck.
- **References** appear at the bottom of each citing slide (`citationFooter`) and on `references`
  slides, which shrink long lists to fit; split longer lists across slides with `from` / `to` (e.g.
  `to: 12` on one slide, `from: 13` on the next). Entries that still do not fit are reported in the
  browser console.
- `<Cite keys="smith2024" locator="p. 3" />` (counted like `[@smith2024]`) and
  `<Bibliography :columns="2" />` (with `all`, `columns`, `fit`, `from`, `keys`, `to`) work anywhere,
  e.g. inside other components.
- **Published decks** only contain the references they show: cited entries, and uncited ones that a
  `<Bibliography>` in a slide or a `references` slide lists with `all` or `keys`. The rest of the
  bibliography file is left out of the build, so a deck can point at a whole reference library. To
  list uncited entries from inside another component, also name them in a slide (e.g. on a
  `references` slide).
- **Problems** are shown on the slides without local paths or file contents; the details are
  printed in the terminal.
- Citations in code, math, HTML tags and comments are ignored, as are escaped brackets (`\[@key]`);
  missing keys render as `[?key]` and are reported in the terminal.
- Author-date labels are not disambiguated (two "Smith, 2020" works both show `Smith, 2020` in the
  text, while the reference list shows 2020a / 2020b).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/features/citations-dark.png" />
  <img alt="Citations" src="./docs/screenshots/features/citations.png" width="640" />
</picture>

## Slidev features

Everything Slidev offers works with the theme; the example deck demonstrates click animations
(`v-click`, `v-clicks`, `v-mark`), motion (`v-motion`), slide transitions, step-by-step code
highlighting, Magic Move, live code (`{monaco-run}`), morphing LaTeX (`<MathMorph>`), Mermaid,
Iconify icons, presenter notes and drawing. See the [Slidev documentation](https://sli.dev/guide/) for details.

The theme adjusts two details:

- **Click order:** a `v-click`, `v-after` or `v-mark` inside an element that is itself revealed by a
  click (such as a `<v-clicks>` item) counts after that element, so relative clicks follow the
  order of the slide (in an item with nested items, after those, which `<v-clicks depth>` numbers
  first). Below, the mark comes on the third click and the last item on the fourth:

  ```md
  <v-clicks>

  - First click
  - Second click, then <span v-mark.underline>marked</span> on the third
  - Fourth click

  </v-clicks>
  ```

  An absolute click there (`v-mark.underline="3"`) reserves its click: relative clicks skip it, so
  the last item comes on the fourth click. Clicks that come later stay free for the list, e.g. a
  `<span v-click="11">` in the 9th of 10 items leaves the items on 1 to 10. Outside such elements,
  absolute clicks keep Slidev's behavior and do not move the relative ones. Components that count
  clicks themselves (`<MathMorph>`, `<v-click-gap>`, `<v-switch>`) keep Slidev's order.

- **Mark colors:** `v-mark` annotations use the accent color (highlights a translucent one) unless
  they set their own color (`v-mark.red`, or a `color` or `class` option).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/features/clicks-dark.png" />
  <img alt="Click animations" src="./docs/screenshots/features/clicks.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/features/code-dark.png" />
  <img alt="Code walkthrough" src="./docs/screenshots/features/code.png" width="640" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/features/math-dark.png" />
  <img alt="Math and icons" src="./docs/screenshots/features/math.png" width="640" />
</picture>

## Contributing

Open the repository in the dev container (VS Code: `Dev Containers: Open Workspace in Container`,
then pick `slidev-theme-illinois.code-workspace`), then:

```shell
npm install         # Install dependencies
npm run dev         # Preview example.md
npm run lint        # Lint
npm run fmt:check   # Check formatting
npm run typecheck   # Type-check
npm run build       # Build example.md
npm run export      # Export example.pdf
npm run screenshot  # Regenerate docs/screenshots (slides with `screenshot: <path>`)
```

Dependency install scripts are disabled and new releases are held back for 7 days (`.npmrc`).
Outside the dev container, install the browser used by `export` and `screenshot` yourself with
`npx playwright install chromium`. Pull requests are linted, type-checked and built by
`.github/workflows/check.yml`.

A slide of `example.md` becomes a screenshot with `screenshot: <path>` in its frontmatter (saved as
`docs/screenshots/<path>.png` and `<path>-dark.png`); `screenshotMode: light` or `dark` exports only
one of them.

Project structure (cross-directory imports use the `#assets/`, `#citations/`, `#components/` and
`#internal/` aliases declared in `package.json`):

- `assets/`: theme assets
  - `logos/`: official Illinois marks (SVG)
- `citations/`: Node-side citation engine
  - `engine.ts`: formats bibliographies and numbers citations
  - `errors.ts`: errors that are safe to show on slides
  - `plugin.ts`: Vite plugin serving `virtual:illinois-citations`
  - `styles.ts`: downloads and caches CSL styles and locales
  - `syntax.ts`: parses Pandoc-style citations
- `components/`: components usable in slides
- `docs/`: documentation assets
  - `screenshots/`: README screenshots (generated; `components/`, `features/`, `layouts/`,
    `looks/<look>/`, `options/`), `<name>.png` in light and `<name>-dark.png` in dark mode
- `example.bib`, `example.md`: example deck (also the source of the screenshots)
- `internal/`: code shared by layouts and components
  - `citations.ts`: client-side citation state and formatting
  - `clicks.ts`: click order and default colors of Slidev's click directives
  - `theme.ts`: options, looks, per-slide state and helpers
  - `*.vue`: layout building blocks (layout root, kicker, pattern, media split, brand logos)
- `layouts/`: slide layouts
- `scripts/`: development scripts
  - `screenshots.ts`: exports the README screenshots
  - `typecheck.ts`: type-checks the theme, ignoring errors inside dependencies
- `setup/`: Slidev setup hooks (markdown transformer, Mermaid, Shiki highlighting themes, UnoCSS, Vite
  plugins, Vue app)
- `slide-top.vue`: per-slide footer and references
- `styles/`: base typography, components, layouts, looks and design tokens

## License

MIT, except for the University of Illinois marks and other third-party material; see
[`LICENSE`](./LICENSE).
