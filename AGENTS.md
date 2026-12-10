# AGENTS.md

Instructions for AI coding agents working in this repository. Project documentation (features,
options, structure, setup) lives in [`README.md`](./README.md); read it first.

## Workflow

- Follow standard software engineering practice: understand the existing code before changing it,
  keep changes focused on the task, and prefer small, reviewable diffs.
- Do not commit, push, publish or open pull requests unless explicitly asked.
- Do not modify files unrelated to the task (including editor, CI and dev container configuration).
- Ask before adding a dependency, changing public options (layout names, frontmatter fields,
  `themeConfig` keys, component props) or making other breaking changes.
- Keep `README.md` in sync with user-facing changes (options, layouts, components, scripts) and
  regenerate screenshots when visuals change.

## Verification

Run all of these before reporting a task as done, and report any failures verbatim:

```shell
npm run lint        # oxlint: must report no errors or warnings
npm run fmt:check   # oxfmt (see the formatting caveat below)
npm run typecheck   # vue-tsc, ignoring errors inside node_modules
npm run build       # builds example.md
```

- For visual changes, export the affected slides in light **and** dark mode and inspect the images
  (e.g. `npx slidev export example.md --format png --range 4 --output <tmp dir>`, plus `--dark`).
  Do not claim a visual change works without looking at it.
- For citation changes, exercise the engine directly (`node <script>.ts` importing
  `citations/engine.ts`) with several styles (numeric and author-date), a missing key, a missing
  bibliography file and an unknown style.
- For dev-server behavior (hot reload of citations), start `slidev` on a free port in the background,
  fetch `/@id/__x00__virtual:illinois-citations`, edit a slide or `.bib` file, fetch again, then stop
  the server.
- When screenshots change, run `npm run screenshot` and check that `README.md` still references only
  existing images.

## Formatting caveat

- Prefer running `oxfmt` on the files you changed (`npx oxfmt <paths>`) and check
  `git diff --stat` afterwards for unrelated changes.
- Never run `oxfmt` on Slidev decks (`*.md` with slide separators): it inserts a blank line after
  `---` and turns frontmatter into slide content. New decks must be added to `ignorePatterns` in
  `.oxfmtrc.json`.

## Code style

- Sort alphabetically wherever order is not semantically meaningful: object keys, interface/type
  members, union members, CSS declarations (within a group), table rows, option lists in docs and
  comments.
- Import across directories with the per-folder aliases `#assets/`, `#citations/`, `#components/`
  and `#internal/` (e.g. `#internal/theme.ts`), never with `../`; same-directory imports use `./`.
  They are standard Node subpath imports (`imports` in `package.json`), so they also resolve when the
  theme is installed as a dependency. Do not use aliases starting with `#/`: Node before 24.14 / 25.4
  rejects them. Add an alias for any new top-level folder that is imported from elsewhere.
- Sort imports: Node built-ins (`node:*`), then packages, then aliases and relative paths, each group
  sorted by path; named imports sorted case-insensitively (enforced by oxlint `sort-imports`).
  Stylesheets must not depend on import order.
- Use only ASCII characters in code, comments, docs and example content (emojis are the exception).
  Use HTML entities (`&middot;`) in templates and `\u` escapes in strings when a typographic
  character is needed.
- Every TypeScript file starts with a file-level JSDoc comment:

  ```ts
  /**
   * @file <Short description of the file>
   */
  ```

  Every Vue SFC starts with an HTML comment describing the component and its options.

- Document every function, interface, interface/type/prop field and non-obvious constant with JSDoc
  (`@param`, `@returns`; oxlint enforces those two once a comment exists, the rest is on you).
  Prefer named, documented interfaces over inline type literals.
- JSDoc comments are always blocks: a newline after `/**`, one `*` line per line of text, and `*/` on
  its own line (never `/** text */`).
  Add inline comments that explain _why_, and separate logical steps with blank lines.
- Use arrow functions assigned to `const` (no `function` declarations), destructure `defineProps`
  (with defaults inline), and avoid nested ternaries, implicit coercion and variable shadowing.
- Initialize every variable on declaration (use `= undefined` explicitly when needed).
- Use kebab-case file names (Slidev still registers `components/foo-bar.vue` as `<FooBar>`).
- Every npm package imported anywhere must be listed in `package.json`: runtime imports in
  `dependencies`, packages Slidev provides at runtime (`@slidev/client`, `vue`) in `peerDependencies`
  (and `devDependencies` for local development), tooling in `devDependencies`. Remove packages that
  are no longer used.
- Use the theme's CSS custom properties (`--il-*`) instead of hard-coded colors and sizes, and make
  every change work on every surface (`auto`, `blue`, `image`, `orange`, `tint`), in light and dark
  mode, and at every density.
- Prefix theme CSS classes with `il-`. Remove CSS, classes, exports and options that are no
  longer used.
- Visual options are resolved in `useIllinois()` from the slide frontmatter, then `themeConfig`
  (the first valid value wins), then a fallback: the look preset (`LOOKS` in `internal/theme.ts`)
  for `accent`, `corners`, `headingFont`, `pattern` and surfaces, a fixed default for `density` and
  `font`. They are applied as `il-*` classes; new options should follow the same pattern. Do not
  add look-dependent options to `slidev.defaults.themeConfig` in `package.json` (it would override
  the look). Look-specific styling lives in `styles/looks.css`; check every look when changing
  shared styles.
- Every asymmetric layout comes as a mirrored pair (`<name>` and `<name>-right`, or `-left` /
  `-right` for media): the `-right` file wraps the base layout with the `mirrored` prop, and
  `MIRRORED_LAYOUTS` in `internal/theme.ts` maps it to its base layout. Media layouts instead pass
  `side` to `internal/split.vue`.
- Prefer flat, typographic styling (rules, labels, whitespace) over filled, rounded, shadowed boxes;
  keep corners consistent (`--il-radius`) and colors within the WCAG AA contrast ratios documented
  in `styles/tokens.css`.

## Brand constraints

- Follow https://brand.illinois.edu where it matters legally: never combine the Block I or Illinois
  wordmark with unit text so that it looks like a wordmark (official unit wordmarks are images
  supplied by the unit), and never alter, recolor or distort the official marks in `assets/logos/`.

## Gotchas

- Layouts receive every frontmatter field as an attribute; `internal/layout-root.vue` only forwards
  `class` and `style`. Read options through `useIllinois().frontmatter`.
- Mermaid renders into a shadow root: style diagrams through `themeCSS` in `setup/mermaid.ts` using
  CSS custom properties, not page CSS.
- Import from `@slidev/client`, not its subpaths (Slidev aliases the package; subpath imports break
  the build).
- `setup/*.ts` and `citations/*.ts` run in Node (loaded by Slidev with jiti), except
  `setup/main.ts` and `setup/mermaid.ts`; everything else runs in the browser. Code highlighting
  colors (also used by Monaco editors) live in `setup/shiki.ts`; keep them within AA contrast on
  every `--il-code-bg`.
- `internal/clicks.ts` wraps the `mounted` hooks of Slidev's `click`, `after`, `click-hide` and
  `mark` directives and reads Vue's vnode tree (`subTree`, `dirs`); check it when upgrading Slidev
  or Vue. It must leave the directives `<v-clicks>` applies (empty `arg`) in Slidev's order, since
  their relative steps assume it; test nested lists (`depth`) after changing it.
- The example deck uses a remote image, and citation styles and locales are downloaded (from the
  commits pinned in `citations/styles.ts`) on first use; builds and exports need network access.
- Everything a deck is built from (slides, option values, bibliography files, citation styles,
  embedded pages) is trusted input, as `README.md` tells users. Do not add hardening against
  crafted bibliography or style files (input caps, time limits, guards around the parsers).
- Reference text is still third-party text (titles, names, URLs), and formatted references are
  rendered with `v-html`: anything that adds markup to them (like `linkify` in
  `citations/engine.ts`) must escape it, and citeproc's HTML only reaches the slides through
  `sanitize`, which keeps citeproc's own formatting tags and nothing else.
- Bibliography keys are arbitrary strings. citation-js writes entry IDs into its HTML unescaped, so
  entries are formatted under generated IDs (`formatEntries`); never pass a key to it as an ID.
  Never use a key to assign to or read from a plain object either (`__proto__`, `constructor`):
  build objects with `Object.fromEntries` and look entries up with `entryOf`
  (`internal/citations.ts`).
- The markdown transformer (`setup/transformers.ts`) rewrites citations in prose only:
  `citations/syntax.ts` skips code, math, tags and `<script>` / `<style>` blocks, and the
  `<Cite>` it writes contains no quote character.
- Citation data is part of the built (often published) deck: only cited entries and uncited ones a
  reference list asks for are formatted (`listedEntries`), and errors shown on slides must be
  `CitationError`s (`citations/errors.ts`), whose messages hold no local paths or file contents.
- `overrides` in `package.json` pin patched versions of `dompurify` and `image-size`, which
  Slidev's toolchain depends on at vulnerable versions; drop an override once `npm audit` stays
  clean without it.
- When editing files with scripts, use function replacers (`s.replace(a, () => b)`): in replacement
  strings, `$` sequences are special (`$$` becomes `$`, and `$` followed by a backtick inserts the
  text before the match), which silently breaks LaTeX and Markdown.
