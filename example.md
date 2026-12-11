---
theme: ../
title: Illinois Slidev Theme
authors:
  - name: Jane Doe
    affiliation: Siebel School of Computing and Data Science
  - name: John Doe
    affiliation: Department of Statistics
event: Theme showcase
date: December 2026
themeConfig:
  unit: Grainger College of Engineering
  footer: Illinois Slidev Theme | Showcase
  bibliography: ./example.bib
  citationStyle: ieee
  sponsors:
    - name: Example Foundation
      note: "Award #0000000"
transition: slide-left | slide-right
screenshot: layouts/cover
---

# A Slidev theme for the University of Illinois

Layouts, citations and components for conference talks, lectures and everything in between

---
layout: agenda
screenshot: layouts/agenda
---

# Agenda

---
transition: slide-up | slide-down
layout: section
screenshot: layouts/section
---

# Layouts

32 layouts (with mirrored variants), configured with options instead of near-duplicates

---
kicker: default
screenshot: layouts/default
---

# Title and body

The workhorse layout. Headings use **Montserrat**, body text **Source Sans 3**, code **Source Code Pro**.

- Bullets are small orange squares, nested bullets are outlined
  - Like this one
- Citations work anywhere in markdown [@mayer2009multimedia]
- Text can be <mark>highlighted</mark>, `code` is inline, links are [underlined](https://illinois.edu)

1. Numbered lists use accent numbers
2. Tables, quotes and code blocks are restyled too

---
layout: two-cols
screenshot: layouts/two-cols
ratio: 3/5
kicker: "two-cols, ratio: 3/5"
---

# Two columns, uneven

The left column gets 60% of the width (`ratio: 3/5`). The default slot fills the left column and `::right::` the right one.

- `ratio` accepts `1/3`, `2:1`, `40%` or `0.4`
- `align: center` vertically centers both columns

::right::

```ts {2-3}
// Highlighting works as usual
const r = parseRatio("3/5");
const cols = `${r}fr ${1 - r}fr`;
```

<Callout type="tip">
Use <code>density: compact</code> on slides that need more room.
</Callout>

---
layout: two-cols-header
kicker: two-cols-header
---

# Header above two columns

::left::

### Left

A full-width header sits above two columns. Use `::left::` and `::right::` for the columns.

::right::

### Right

| Option  | Values                       |
| ------- | ---------------------------- |
| `align` | `top`, `center`, `bottom`    |
| `ratio` | `1/2`, `1/3`, `60%`          |

---
layout: compare
screenshot: layouts/compare
labels: [Before, After]
kicker: compare
---

# Compare two approaches

::left::

- Slides as **documents**
- Dense bullet lists
- Reading along with the speaker

::right::

- Slides as **visual support**
- One idea per slide
- Words spoken, visuals shown [@mayer2009multimedia]

---
layout: grid
screenshot: layouts/grid
columns: 3
kicker: "grid, columns: 3"
---

# Every block becomes a cell

<Card title="Conference talks" label="External">

Cover with authors and affiliations, `fact` and `figure` slides, per-slide citations.

</Card>

<Card title="Lectures" label="Courses" tone="outline">

`density: compact`, `Callout`, `Steps`, a hyperlegible font option and appendix numbering [@mayer2003nine].

</Card>

<Card title="Everything else" label="Internal" tone="accent">

Free-form `canvas` slides with draggable elements, `media-left` / `media-right` slides and full dark mode.

</Card>

---
layout: image-right
image: https://cdn.jsdelivr.net/gh/slidevjs/slidev-covers@d9728e5d19b64fbf5b67e94b1421f0d78e382fed/static/NtcKHag5GA4.webp
ratio: 2/5
kicker: "image-right, ratio: 2/5"
caption: Photo via slidevjs/slidev-covers (Unsplash)
---

# Content beside media

`image-left` and `image-right` are shortcuts for `media-left` and `media-right`, which also handle video and iframes.

- `ratio`: media share of the width
- `frame: inset` adds padding and rounded corners
- `fit: contain` for screenshots and diagrams

---
layout: media-left
screenshot: layouts/media
ratio: 1/2
frame: inset
caption: Scaled dot-product attention
kicker: "media-left, frame: inset"
---

# Any content as media

The `::media::` slot holds code, diagrams, tables or components [@vaswani2017attention].

With `frame: inset` the media panel gets a margin and rounded corners.

::media::

```python
def attention(q, k, v):
    scores = q @ k.T / sqrt(d)
    return softmax(scores) @ v
```

---
transition: fade-out
layout: image
screenshot: layouts/image
image: https://cdn.jsdelivr.net/gh/slidevjs/slidev-covers@d9728e5d19b64fbf5b67e94b1421f0d78e382fed/static/NtcKHag5GA4.webp
caption: Photo via slidevjs/slidev-covers (Unsplash)
kicker: image
---

# Let a photo carry the slide

---
transition: view-transition
layout: figure
screenshot: layouts/figure
caption: A figure slide gives one chart or diagram as much room as possible.
source: Diagram drawn with Mermaid
kicker: figure
---

# Figure with caption

```mermaid
flowchart LR
  A[Write markdown] --> B[Cite with @key]
  B --> C{Footer or bibliography?}
  C -->|per slide| D[Footer references]
  C -->|end of talk| E[References slide]
```

---
transition: fade
layout: statement
screenshot: layouts/statement
---

# One idea per slide. _Say it big._

The statement layout is for the sentence you want the audience to remember [@reynolds2008presentation; @duarte2008slideology].

---
layout: center
screenshot: layouts/center
kicker: center
---

# Centered on both axes

For short, standalone content

---
transition: fade
layout: quote
screenshot: layouts/quote
author: Edward R. Tufte
role: The Visual Display of Quantitative Information
---

Above all else show the data.

---
layout: fact
screenshot: layouts/fact
---

# 32

layouts, counting the mirrored variants

---
layout: fact
screenshot: components/stat
kicker: fact, Stat
---

<Stat value="4" label="looks" note="bold, classic, minimal, swiss" />
<Stat value="10k+" label="citation styles" note="Any style from the CSL repository" />
<Stat value="2" label="color modes" note="On every layout" :accent="false" />

---
layout: people
screenshot: layouts/people
kicker: people
people:
  - name: Jane Doe
    role: Lead author
    affiliation: Siebel School of Computing and Data Science
  - name: John Doe
    role: Co-author
    affiliation: Department of Statistics
  - name: Alex Doe
    role: Advisor
    affiliation: School of Information Sciences
---

# People

---
transition: slide-up | slide-down
layout: section
---

# Components & surfaces

Flat cards, callouts, steps, stats, frames and the Illinois marks

---
screenshot: components/callout
kicker: Callout, Steps
---

# Callouts and steps

<Steps :items="['Draft', {title: 'Review', text: 'Advisor and co-authors'}, 'Rehearse', 'Present']" :current="2" />

<div class="grid grid-cols-2 gap-6">
<Callout type="note">Callouts come in five types: note, tip, important, warning and question.</Callout>
<Callout type="warning" title="Heads up">Titles can be changed or hidden.</Callout>
</div>

---
surface: tint
screenshot: components/frame-logo-qr
kicker: "surface: tint"
---

# Surfaces

Every layout takes a `surface`: `auto`, `tint`, `blue`, `orange` or `image` (any `background`).

<div class="grid grid-cols-3 gap-6 mt-6">
<Card label="Frame" tone="plain">
<Frame src="https://cdn.jsdelivr.net/gh/slidevjs/slidev-covers@d9728e5d19b64fbf5b67e94b1421f0d78e382fed/static/NtcKHag5GA4.webp" aspect="4/3" />
</Card>
<Card label="Marks" tone="plain">
<div class="flex flex-col items-start gap-5">
<IllinoisLogo kind="wordmark" height="1.6rem" />
<IllinoisLogo kind="formal" height="2.6rem" />
</div>
</Card>
<Card label="QR code" tone="plain">
<QrCode value="https://illinois.edu" size="7rem" />
</Card>
</div>

---
kicker: surface, colorSchema
screenshot: options/color-schemes
---

# Surfaces and color schemes

`surface` picks the palette. `colorSchema` (or Slidev's dark-mode toggle) picks the light or dark version of `auto` and `tint`; `blue` and `orange` are always dark.

<div class="grid grid-cols-4 gap-3 mt-4">
<div class="swatch il-surface-auto il-schema-light"><strong>auto</strong><span>light</span><em>accent</em></div>
<div class="swatch il-surface-tint il-schema-light"><strong>tint</strong><span>light</span><em>accent</em></div>
<div class="swatch il-surface-blue il-schema-light"><strong>blue</strong><span>light</span><em>accent</em></div>
<div class="swatch il-surface-orange il-schema-light"><strong>orange</strong><span>light</span><em>accent</em></div>
<div class="swatch il-surface-auto il-schema-dark"><strong>auto</strong><span>dark</span><em>accent</em></div>
<div class="swatch il-surface-tint il-schema-dark"><strong>tint</strong><span>dark</span><em>accent</em></div>
<div class="swatch il-surface-blue il-schema-dark"><strong>blue</strong><span>dark</span><em>accent</em></div>
<div class="swatch il-surface-orange il-schema-dark"><strong>orange</strong><span>dark</span><em>accent</em></div>
</div>

<style>
.swatch {
  background: var(--il-bg);
  border: var(--il-rule) solid var(--il-rule-color);
  border-radius: var(--il-radius);
  color: var(--il-muted);
  display: flex;
  flex-direction: column;
  font-size: var(--il-size-small);
  padding: 0.8em 1em;
}

.swatch strong {
  color: var(--il-heading);
}

.swatch em {
  color: var(--il-accent-text);
  font-style: normal;
}
</style>

---
transition: fade
layout: statement
surface: orange
---

# Orange surface, used sparingly

---
layout: canvas
screenshot: layouts/canvas
guides: true
---

# Free-form canvas

<v-drag pos="134,363,330,150">
<Card title="Drag me" tone="accent">
In <code>slidev</code> dev mode, double-click to move and resize. Positions are saved back to the markdown.
</Card>
</v-drag>

<v-drag pos="606,243,360,120">
<Callout type="tip"><code>guides: true</code> shows a dot grid while you arrange things.</Callout>
</v-drag>

<v-drag-arrow pos="400,230,110,60" />

---
density: compact
kicker: "density: compact"
---

# Dense lecture slide

Some slides simply need more on them. `density: compact` (per slide, or deck-wide in `themeConfig`) tones down type and spacing.

<div class="grid grid-cols-2 gap-8">
<div>

| Model      | Layers | Top-1 error |
| ---------- | -----: | ----------: |
| ResNet-50  |     50 |      22.85% |
| ResNet-101 |    101 |      21.75% |
| ResNet-152 |    152 |      21.43% |

ImageNet validation, 10-crop testing [@he2016deep, tab. 3].

</div>
<div>

```ts
// Long code is fine at compact density
export function softmax(xs: number[]) {
  const max = Math.max(...xs);
  const exps = xs.map(x => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sum);
}
```

</div>
</div>

---
transition: slide-up | slide-down
layout: section
---

# Slidev features

Everything Slidev does works with the theme: animations, code, math, diagrams, icons and more

---
kicker: v-click, v-mark
screenshot: features/clicks
---

# Reveal things one click at a time

<v-clicks depth="2">

- `<v-clicks>` reveals list items one by one
  - and, with `depth="2"`, nested items in order
- `v-click` reveals any element, `v-after` shows it together with the previous one
- `v-mark` draws <span v-mark.circle>circles</span>, <span v-mark.underline>underlines</span> and <span v-mark.highlight>highlights</span>, one click after the item that contains them
- Numbered clicks hold their place: <span v-mark.box="9">this box</span> is drawn on click 9, so the tip below waits for click 10

</v-clicks>

<div v-click class="mt-6">
<Callout type="tip">Press <kbd>space</kbd> or <kbd>right</kbd> to step through clicks, <kbd>down</kbd> to skip to the next slide.</Callout>
</div>

<!--
Presenter notes go in an HTML comment at the end of a slide. Press P (or open /presenter) to see them
next to a timer and the next slide.
-->

---
kicker: "v-clicks depth, numbered clicks"
---

# Each item names the click it appears on

<v-clicks depth="2">

- Click 1
  - Click 2
  - Click 3
- Click 4
  - Click 5, then <span v-click="9">click 9</span>
  - Click 6, then <span v-mark.circle="7">click 7</span>
- Click 8: relative clicks skip the numbers that nested numbered clicks reserve

</v-clicks>

<p v-click>Click 10</p>

<v-clicks depth="2">

- Click 11
  - Click 12

</v-clicks>

---
kicker: "v-motion, transition: fade-out"
transition: fade-out
---

# Elements can move, slides can transition

<div class="grid grid-cols-3 gap-6 mt-8">
<div v-motion :initial="{y: 40, opacity: 0}" :enter="{y: 0, opacity: 1, transition: {delay: 100}}">
<Stat value="v-motion" label="enter, leave and click-driven motion" :accent="false" />
</div>
<div v-motion :initial="{y: 40, opacity: 0}" :enter="{y: 0, opacity: 1, transition: {delay: 300}}">
<Stat value="slide-left" label="this deck's transition (headmatter)" :accent="false" />
</div>
<div v-motion :initial="{y: 40, opacity: 0}" :enter="{y: 0, opacity: 1, transition: {delay: 500}}">
<Stat value="fade-out" label="this slide's transition (frontmatter)" :accent="false" />
</div>
</div>

---
kicker: line highlighting
layout: two-cols
ratio: 2/5
screenshot: features/code
---

# Highlight code step by step

Line ranges after the language (`{1|2-3|all}`) highlight lines on successive clicks.

`lines: true` adds line numbers, and `{monaco}` turns a block into an editor.

::right::

```ts {1|2-4|6|all}{lines: true}
const fibonacci = (n: number): number => {
  // Naive recursion: fine for a slide
  if (n < 2) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
};
console.log(fibonacci(10));
```

---
kicker: magic-move
---

# Animate between code versions

````md magic-move {lines: true}
```ts
const total = (prices) => {
  let sum = 0;
  for (const price of prices) sum += price;
  return sum;
};
```
```ts
const total = (prices: number[]): number =>
  prices.reduce((sum, price) => sum + price, 0);
```
````

---
kicker: monaco-run
---

# Run code on the slide

```ts {monaco-run}
const greet = (name: string) => `Hello, ${name}!`;
console.log(greet("Illinois"));
```

---
kicker: LaTeX, Iconify
layout: two-cols-header
screenshot: features/math
---

# LaTeX math and 200,000+ icons

::left::

Inline math like $e^{i\pi} + 1 = 0$, or display math:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

::right::

Icons from [Iconify](https://icones.js.org), e.g. `<carbon-education />`:

<div class="flex gap-6 mt-4 text-4xl text-accent">
<carbon-education />
<carbon-chart-line />
<carbon-machine-learning-model />
<carbon-microscope />
<carbon-earth-americas />
</div>

---
kicker: MathMorph
layout: two-cols-header
screenshot: components/math-morph
---

# Equations that morph

`<MathMorph>` animates between steps on click, like Magic Move for code.

::left::

<MathMorph :steps="['(a + b)^2', '(a + b)(a + b)', 'a^2 + ab + ba + b^2', 'a^2 + 2ab + b^2']" />

::right::

<MathMorph :steps="['\\frac{a}{b} + \\frac{c}{d}', '\\frac{ad}{bd} + \\frac{bc}{bd}', '\\frac{ad + bc}{bd}']" />

---
kicker: presenter mode
---

# Built for presenting

| Key                          | Action                                       |
| ---------------------------- | -------------------------------------------- |
| <kbd>d</kbd>                 | Toggle dark mode                             |
| <kbd>f</kbd>                 | Toggle fullscreen                            |
| <kbd>g</kbd>                 | Go to a slide                                |
| <kbd>o</kbd>                 | Slide overview                               |
| <kbd>space</kbd>             | Next animation or slide                      |

Open `/presenter` for notes, a timer and the next slide; draw on slides with the pen in the toolbar;
record yourself with the camera view; export to PDF, PNG or PPTX with `slidev export`.

---
transition: slide-up | slide-down
layout: section-right
pattern: dots
---

# Looks & options

Four looks, background patterns, mirrored layouts and a branded footer

---
transition: slide-up | slide-down
layout: cover
authors: [Jane Doe, John Doe]
event: "look: minimal"
look: minimal
screenshot: looks/minimal/cover
---

# A minimal look

Monochrome Illini Blue, light Montserrat and hairlines instead of fills

---
transition: slide-up | slide-down
hideInToc: true
layout: section
look: minimal
screenshot: looks/minimal/section
---

# Quiet section slides

Light type, a muted numeral, no pattern

---
kicker: "look: minimal"
look: minimal
screenshot: looks/minimal/content
---

# Same content, different look

- One option switches typography, colors, surfaces and patterns
- Individual options (`accent`, `pattern`, ...) still override the look
- Works per slide, too

<div class="grid grid-cols-2 gap-6 mt-6">
<Stat value="4" label="looks" note="bold, classic, minimal, swiss" />
<Card label="Card" title="Cards follow the look">Fills, outlines and corners change with it.</Card>
</div>

---
transition: slide-up | slide-down
layout: cover
authors: [Jane Doe, John Doe]
event: "look: bold"
look: bold
screenshot: looks/bold/cover
---

# A bold look

Heavy uppercase type, a grid pattern and accent bars

---
transition: slide-up | slide-down
hideInToc: true
layout: section
look: bold
screenshot: looks/bold/section
---

# Loud section slides

Uppercase titles, outlined numerals, a grid pattern

---
kicker: "look: bold"
look: bold
screenshot: looks/bold/content
---

# Same content, different look

- One option switches typography, colors, surfaces and patterns
- Individual options (`accent`, `pattern`, ...) still override the look
- Works per slide, too

<div class="grid grid-cols-2 gap-6 mt-6">
<Stat value="4" label="looks" note="bold, classic, minimal, swiss" />
<Card label="Card" title="Cards follow the look">Fills, outlines and corners change with it.</Card>
</div>

---
transition: slide-up | slide-down
layout: cover
authors: [Jane Doe, John Doe]
event: "look: swiss"
look: swiss
screenshot: looks/swiss/cover
---

# A Swiss look

International Typographic Style: heavy type at extreme scale, rules and blocks

---
transition: slide-up | slide-down
hideInToc: true
layout: section
look: swiss
screenshot: looks/swiss/section
---

# Numbers as graphics

Huge numerals, flush-left type [@muller1981grid]

---
kicker: "look: swiss"
look: swiss
screenshot: looks/swiss/content
---

# Same content, different look

- One option switches typography, colors, surfaces and patterns
- Individual options (`accent`, `pattern`, ...) still override the look
- Works per slide, too

<div class="grid grid-cols-2 gap-6 mt-6">
<Stat value="4" label="looks" note="bold, classic, minimal, swiss" />
<Card label="Card" title="Cards follow the look">Fills, outlines and corners change with it.</Card>
</div>

---
layout: image-left
caption: Photo via slidevjs/slidev-covers (Unsplash)
footerMark: wordmark
footerSponsors: true
image: https://cdn.jsdelivr.net/gh/slidevjs/slidev-covers@d9728e5d19b64fbf5b67e94b1421f0d78e382fed/static/NtcKHag5GA4.webp
kicker: image-left, footerMark, footerSponsors
screenshot: options/footer
---

# Mirrored layouts and a branded footer

Asymmetric layouts come in pairs: `image-left` / `image-right`, `cover` / `cover-right`, `section` / `section-right`, ...

- `footerMark` adds the Illinois mark to the footer
- `footerSponsors` adds the sponsor logos
- Both work deck-wide (`themeConfig`) or per slide

---
colorSchema: dark
kicker: "colorSchema: dark"
screenshot: options/color-scheme-override
screenshotMode: light
---

# A dark slide in a light deck

`colorSchema: dark` or `colorSchema: light` overrides the color scheme of a single slide, for example to switch the second half of a talk to dark.

```ts
// Code highlighting follows the slide's scheme
const colorSchema = "dark";
```

---
colorSchema: light
kicker: "colorSchema: light"
screenshot: options/color-scheme-override
screenshotMode: dark
---

# A light slide in a dark deck

The same works the other way round: this slide stays light when the deck is shown in dark mode.

---
transition: slide-up | slide-down
layout: section
---

# Citations

BibTeX in, any CSL style out

---
screenshot: features/citations
kicker: Pandoc citations
---

# Citing works

Write Pandoc-style citations in markdown. They are numbered across the whole deck, and the slide's own references appear in the footer [@sweller1988cognitive; @mayer2009multimedia].

| Markdown                                   | Renders as                               |
| ------------------------------------------ | ---------------------------------------- |
| `[@tufte2001visual]`                       | [@tufte2001visual]                       |
| `[@tufte2001visual, p. 92]`                | [@tufte2001visual, p. 92]                |
| `[see @he2016deep; @vaswani2017attention]` | [see @he2016deep; @vaswani2017attention] |

Set `citationStyle` to `ieee`, `acm`, `apa`, `chicago`, any other [CSL style](https://github.com/citation-style-language/styles) or a `.csl` file.

---
citationFooter: false
kicker: "citationFooter: false"
---

# Related work

A slide with many citations can turn off its footer and leave them to the references slides.

- Information and computation [@shannon1948mathematical; @turing1950computing; @dijkstra1968goto]
- Sequence models [@hochreiter1997long; @vaswani2017attention; @devlin2019bert]
- Deep learning [@krizhevsky2012imagenet; @lecun2015deep; @goodfellow2016deep; @kingma2015adam]
- Presentation design [@tufte2003cognitive; @reynolds2008presentation; @duarte2008slideology]

---
layout: references
screenshot: layouts/references
to: 10
---

# References

---
from: 11
layout: references
---

# References (continued)

---
transition: fade
layout: end
screenshot: layouts/end
qr: https://github.com/wakeful-cloud/slidev-theme-illinois
---

# Thank you

Questions? Find the theme, docs and this deck on GitHub.

---
transition: slide-up | slide-down
layout: appendix
screenshot: layouts/appendix
---

# Appendix

Backup slides are numbered A1, A2, ...

---
kicker: after the appendix
---

# A backup slide

Page numbers after the `appendix` slide restart with an "A" prefix, so the main talk's slide count stays honest.
