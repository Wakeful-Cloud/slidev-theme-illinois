/**
 * @file Shared theme state: resolved theme config, per-slide options (surface, density, look,
 * color schema, chrome) and helpers for logos, ratios and slide metadata.
 */

import {handleBackground, useDarkMode, useSlideContext} from "@slidev/client";
import type {SlideRoute} from "@slidev/types";
import {computed, type CSSProperties} from "vue";
import blockIBlue from "#assets/logos/block-i-blue.svg";
import blockIFull from "#assets/logos/block-i-full.svg";
import blockIOrange from "#assets/logos/block-i-orange.svg";
import wordmarkBlue from "#assets/logos/wordmark-blue.svg";
import wordmarkFormalBlue from "#assets/logos/wordmark-formal-blue.svg";
import wordmarkFormalFull from "#assets/logos/wordmark-formal-full.svg";
import wordmarkFormalOrange from "#assets/logos/wordmark-formal-orange.svg";
import wordmarkFull from "#assets/logos/wordmark-full.svg";
import wordmarkOrange from "#assets/logos/wordmark-orange.svg";
import wordmarkVerticalBlue from "#assets/logos/wordmark-vertical-blue.svg";
import wordmarkVerticalFull from "#assets/logos/wordmark-vertical-full.svg";
import wordmarkVerticalOrange from "#assets/logos/wordmark-vertical-orange.svg";

/**
 * Accent color
 */
type Accent = "blue" | "industrial" | "orange";

/**
 * Footer visibility
 */
type Chrome = "full" | "minimal" | "none";

/**
 * Corner style
 */
type Corners = "rounded" | "square";

/**
 * Type scale and spacing
 */
type Density = "compact" | "regular" | "relaxed";

/**
 * Typeface set (`hyperlegible` uses Atkinson Hyperlegible Next)
 */
type Font = "brand" | "hyperlegible";

/**
 * Illinois mark in the footer
 */
type FooterMark = "block-i" | "none" | "wordmark";

/**
 * Heading typeface
 */
type HeadingFont = "montserrat" | "source-sans";

/**
 * Overall look (a preset of the other look options plus look-specific styling)
 */
type Look = "bold" | "classic" | "minimal" | "swiss";

/**
 * Color of the Illinois marks on dark backgrounds
 */
type MarkColor = "blue" | "orange";

/**
 * Official Illinois mark
 */
export type MarkKind = "block-i" | "formal" | "vertical" | "wordmark";

/**
 * Mark color variant (`full` for light backgrounds, `blue`/`orange` for dark ones)
 */
export type MarkVariant = "blue" | "full" | "orange";

/**
 * Background pattern of cover, section and end slides
 */
export type Pattern = "dots" | "grid" | "lines" | "none";

/**
 * Slide background palette
 */
export type Surface = "auto" | "blue" | "image" | "orange" | "tint";

/**
 * A logo/brand reference (unit, affiliation, sponsor)
 */
export interface BrandRef {
  /**
   * Logo for light backgrounds (URL or `public/` path)
   */
  logo?: string;

  /**
   * Logo for dark backgrounds
   */
  logoDark?: string;

  /**
   * Name (shown when there is no logo, and as alternative text)
   */
  name?: string;

  /**
   * Small note below the logo, e.g. an award number
   */
  note?: string;

  /**
   * Link target
   */
  url?: string;
}

/**
 * The theme's `themeConfig` options
 */
interface IllinoisThemeConfig {
  /**
   * Accent color
   */
  accent?: Accent;

  /**
   * Institution logos on the cover
   */
  affiliations?: (BrandRef | string)[];

  /**
   * BibTeX or CSL-JSON file(s), relative to the slides file
   */
  bibliography?: string | string[];

  /**
   * Footer visibility
   */
  chrome: Chrome;

  /**
   * List each slide's references at its bottom
   */
  citationFooter: boolean;

  /**
   * Citation locale (default `en-US`)
   */
  citationLang?: string;

  /**
   * CSL style name or `.csl` path (default `ieee`)
   */
  citationStyle?: string;

  /**
   * Corner style
   */
  corners?: Corners;

  /**
   * Type scale and spacing
   */
  density: Density;

  /**
   * Typeface set
   */
  font: Font;

  /**
   * Footer text
   */
  footer?: string;

  /**
   * Illinois mark in the footer
   */
  footerMark: FooterMark;

  /**
   * Show the sponsor logos in the footer
   */
  footerSponsors: boolean;

  /**
   * Heading typeface
   */
  headingFont?: HeadingFont;

  /**
   * Overall look
   */
  look: Look;

  /**
   * Color of the Illinois marks on dark backgrounds
   */
  markColor?: MarkColor;

  /**
   * Background pattern of cover, section and end slides
   */
  pattern?: Pattern;

  /**
   * Surface of section and appendix slides
   */
  sectionSurface?: Surface;

  /**
   * Sponsors on the end slide (and in the footer)
   */
  sponsors?: (BrandRef | string)[];

  /**
   * Surface of content slides
   */
  surface?: Surface;

  /**
   * Surface of cover and end slides
   */
  titleSurface?: Surface;

  /**
   * Department or college shown on the cover
   */
  unit?: BrandRef | string;
}

/**
 * Route metadata added by Slidev (only the parts used here)
 */
interface RouteMeta {
  /**
   * Slide information
   */
  slide?: Partial<SlideMeta>;
}

/**
 * Per-slide metadata available on a route
 */
interface SlideMeta {
  /**
   * Slide frontmatter
   */
  frontmatter: Record<string, unknown>;

  /**
   * Slide title (from its first heading)
   */
  title: string;
}

/**
 * Footer settings from least to most visible
 */
const CHROME_ORDER: Chrome[] = ["none", "minimal", "full"];

/**
 * Valid option values
 */
const ACCENTS = new Set<Accent>(["blue", "industrial", "orange"]);
const CHROMES = new Set<Chrome>(["full", "minimal", "none"]);
const CORNERS = new Set<Corners>(["rounded", "square"]);
const DENSITIES = new Set<Density>(["compact", "regular", "relaxed"]);
const FONTS = new Set<Font>(["brand", "hyperlegible"]);
const HEADING_FONTS = new Set<HeadingFont>(["montserrat", "source-sans"]);
const LOOK_NAMES = new Set<Look>(["bold", "classic", "minimal", "swiss"]);
const MARK_KINDS = new Set<MarkKind>(["block-i", "formal", "vertical", "wordmark"]);
const PATTERNS = new Set<Pattern>(["dots", "grid", "lines", "none"]);
const SURFACES = new Set<Surface>(["auto", "blue", "image", "orange", "tint"]);

/**
 * Theme config defaults (mirrors package.json `slidev.defaults.themeConfig`, except `citationStyle`,
 * which the Node-side citation engine defaults)
 */
const DEFAULTS: IllinoisThemeConfig = {
  chrome: "full",
  citationFooter: true,
  density: "regular",
  font: "brand",
  footerMark: "none",
  footerSponsors: false,
  look: "classic",
};

/**
 * Option values of each look (explicit `themeConfig` and frontmatter values take precedence)
 */
interface LookPreset {
  /**
   * Accent color
   */
  accent: Accent;

  /**
   * Corner style
   */
  corners: Corners;

  /**
   * Heading typeface
   */
  headingFont: HeadingFont;

  /**
   * Background pattern of cover, section and end slides
   */
  pattern: Pattern;

  /**
   * Surface of section and appendix slides
   */
  sectionSurface: Surface;

  /**
   * Surface of content slides
   */
  surface: Surface;

  /**
   * Surface of cover and end slides
   */
  titleSurface: Surface;
}

/**
 * Look presets. Every look is light in light mode: dark surfaces (`blue`, `orange`) are opt-in
 */
const LOOKS: Record<Look, LookPreset> = {
  // Heavy uppercase Montserrat, grid pattern, accent bars under titles
  bold: {
    accent: "orange",
    corners: "square",
    headingFont: "montserrat",
    pattern: "grid",
    sectionSurface: "tint",
    surface: "auto",
    titleSurface: "tint",
  },
  // Tinted title and section slides, Montserrat headings, orange accents, line pattern
  classic: {
    accent: "orange",
    corners: "rounded",
    headingFont: "montserrat",
    pattern: "lines",
    sectionSurface: "tint",
    surface: "auto",
    titleSurface: "tint",
  },
  // Monochrome Illini Blue, light Montserrat, outlines instead of fills
  minimal: {
    accent: "blue",
    corners: "square",
    headingFont: "montserrat",
    pattern: "none",
    sectionSurface: "auto",
    surface: "auto",
    titleSurface: "auto",
  },
  // International Typographic Style: heavy type at extreme scale, rules and blocks
  swiss: {
    accent: "orange",
    corners: "square",
    headingFont: "montserrat",
    pattern: "none",
    sectionSurface: "auto",
    surface: "auto",
    titleSurface: "auto",
  },
};

/**
 * Defaults of a layout
 */
interface LayoutDefault {
  /**
   * Footer visibility
   */
  chrome?: Chrome;

  /**
   * Surface; `section` and `title` stand for the look's section and title surfaces
   */
  surface?: Surface | "section" | "title";
}

/**
 * Per-layout defaults (overridable with `surface:` / `chrome:` frontmatter)
 */
const LAYOUT_DEFAULTS: Record<string, LayoutDefault> = {
  appendix: {chrome: "none", surface: "section"},
  canvas: {chrome: "minimal"},
  cover: {chrome: "none", surface: "title"},
  end: {chrome: "none", surface: "title"},
  image: {chrome: "none", surface: "image"},
  section: {chrome: "minimal", surface: "section"},
};

/**
 * Mirrored layouts and the layout they mirror
 */
const MIRRORED_LAYOUTS: Record<string, string> = {
  "appendix-right": "appendix",
  "cover-right": "cover",
  "end-right": "end",
  "fact-right": "fact",
  "quote-right": "quote",
  "section-right": "section",
  "statement-right": "statement",
};

/**
 * Base layout of a (possibly mirrored) layout name
 * @param name Layout name
 * @returns Base layout name
 */
const baseLayout = (name: unknown) =>
  typeof name === "string" ? (MIRRORED_LAYOUTS[name] ?? name) : undefined;

/**
 * Official mark URLs by kind and variant
 */
const MARKS: Record<MarkKind, Record<MarkVariant, string>> = {
  "block-i": {blue: blockIBlue, full: blockIFull, orange: blockIOrange},
  formal: {blue: wordmarkFormalBlue, full: wordmarkFormalFull, orange: wordmarkFormalOrange},
  vertical: {
    blue: wordmarkVerticalBlue,
    full: wordmarkVerticalFull,
    orange: wordmarkVerticalOrange,
  },
  wordmark: {blue: wordmarkBlue, full: wordmarkFull, orange: wordmarkOrange},
};

/**
 * Vertical alignment values for column layouts
 */
const ALIGN_ITEMS: Record<string, string> = {
  bottom: "end",
  center: "center",
  top: "start",
};

/**
 * URL of an official Illinois mark
 * @param kind Mark
 * @param variant Color variant
 * @returns Asset URL
 */
export const markUrl = (kind: MarkKind, variant: MarkVariant) => MARKS[kind][variant];

/**
 * Mark kind from a layout's `mark` frontmatter
 * @param value Frontmatter value (`none` or `false` hides the mark)
 * @param fallback Mark used when the value is missing or invalid
 * @returns Mark kind, or `undefined` to hide the mark
 */
export const markFromFrontmatter = (value: unknown, fallback: MarkKind): MarkKind | undefined => {
  if (value === "none" || value === false) {
    return undefined;
  }
  return MARK_KINDS.has(value as MarkKind) ? (value as MarkKind) : fallback;
};

/**
 * Metadata of a slide route (frontmatter and title)
 * @param route Slide route
 * @returns Slide metadata
 */
const slideMeta = (route: SlideRoute): SlideMeta => {
  const slide = (route.meta as RouteMeta | undefined)?.slide;
  return {frontmatter: slide?.frontmatter ?? {}, title: slide?.title ?? ""};
};

/**
 * Protocols a link target may use
 */
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/**
 * Base that relative link targets are resolved against to find their protocol
 */
const URL_BASE = "https://relative.invalid/";

/**
 * A link target from frontmatter or theme config, allowing only web and mail links (no
 * `javascript:` or `data:` URLs)
 * @param value URL
 * @returns The URL, or `undefined` when it is missing, malformed or uses another scheme
 */
export const safeUrl = (value: unknown) => {
  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  // Browsers drop tabs, newlines and leading control characters before they read the scheme
  // (`java\tscript:` runs as `javascript:`), so the URL is parsed the way they parse it instead
  // of matched as text
  try {
    return SAFE_PROTOCOLS.has(new URL(value, URL_BASE).protocol) ? value : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Text alternative of a layout's image from its `alt` frontmatter (empty marks it decorative)
 * @param frontmatter Slide frontmatter
 * @returns Alt text
 */
export const altText = (frontmatter: Record<string, unknown>) => {
  const value = frontmatter["alt"];
  return typeof value === "string" ? value : "";
};

/**
 * A section listed in the agenda
 */
interface SectionEntry {
  /**
   * Displayed number (`01`, `02`, ..., or the section's own `number`)
   */
  label: string;

  /**
   * Route number of the section slide
   */
  no: number;

  /**
   * Section title (without inline HTML)
   */
  title: string;
}

/**
 * Route number of the first `appendix` slide
 * @param routes Slide routes
 * @returns Route number, or `undefined` without an appendix
 */
export const appendixStart = (routes: SlideRoute[]) =>
  routes.find(route => baseLayout(slideMeta(route).frontmatter["layout"]) === "appendix")?.no;

/**
 * Displayed number of a section
 * @param value The section's `number` frontmatter
 * @param index Automatic number (1-based)
 * @returns Label, or `undefined` when hidden with `number: false`
 */
export const sectionLabel = (value: unknown, index: number) => {
  if (value === false) {
    return undefined;
  }
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  const number = typeof value === "number" ? value : index;
  return String(number).padStart(2, "0");
};

/**
 * Sections listed in the agenda: `section` slides before the appendix, without `hideInToc: true`
 * @param routes Slide routes
 * @returns Listed sections, in order
 */
export const listedSections = (routes: SlideRoute[]): SectionEntry[] => {
  const end = appendixStart(routes) ?? Number.POSITIVE_INFINITY;

  return routes
    .filter(route => {
      const {frontmatter} = slideMeta(route);
      return (
        route.no < end &&
        baseLayout(frontmatter["layout"]) === "section" &&
        frontmatter["hideInToc"] !== true
      );
    })
    .map((route, index) => {
      const {frontmatter, title} = slideMeta(route);
      return {
        label: sectionLabel(frontmatter["number"], index + 1) ?? "",
        no: route.no,

        // Slide titles may contain inline HTML
        title: title.replaceAll(/<[^>]+>/gu, "").trim() || "Section",
      };
    });
};

/**
 * Normalize a brand reference given as a plain name or an object
 * @param value Brand reference
 * @returns Brand object, or `undefined`
 */
export const normalizeBrand = (value: BrandRef | string | null | undefined) => {
  if (value === undefined || value === null) {
    return undefined;
  }
  return typeof value === "string" ? {name: value} : value;
};

/**
 * Normalize a list of brand references, dropping empty entries
 * @param values Brand references (anything else, e.g. `false`, yields no brands)
 * @returns Brand objects
 */
export const normalizeBrands = (values: unknown): BrandRef[] =>
  Array.isArray(values)
    ? values.flatMap(value => normalizeBrand(value as BrandRef | string | null) ?? [])
    : [];

/**
 * Parse a ratio without validating the result (see `parseRatio`)
 * @param value Ratio
 * @returns Fraction (possibly `NaN` or infinite), or `undefined` when not a number or string
 */
const parseRatioValue = (value: unknown): number | undefined => {
  if (typeof value === "number") {
    return value > 1 ? value / 100 : value;
  }
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();

  // "1/3" means one third; "2:3" means 2 parts to 3 parts
  const fraction = /^(\d+(?:\.\d+)?)\s*([/:])\s*(\d+(?:\.\d+)?)$/u.exec(trimmed);
  if (fraction) {
    const [, a, separator, b] = fraction;
    const numerator = Number(a);
    const denominator = Number(b);
    return separator === ":" ? numerator / (numerator + denominator) : numerator / denominator;
  }

  // "40%"
  if (trimmed.endsWith("%")) {
    return Number.parseFloat(trimmed) / 100;
  }

  // "0.4" or "40"
  const number = Number.parseFloat(trimmed);
  return number > 1 ? number / 100 : number;
};

/**
 * Parse a ratio like `1/3`, `2:3`, `40%` or `0.4` into a fraction (0..1)
 * @param value Ratio
 * @param fallback Value used when `value` is missing or invalid
 * @returns Fraction
 */
export const parseRatio = (value: unknown, fallback: number): number => {
  const result = parseRatioValue(value);
  return result !== undefined && Number.isFinite(result) && result >= 0 ? result : fallback;
};

/**
 * Clamp a column share to 15-85%, so neither column of a two-column layout collapses
 * @param fraction Share of a column
 * @returns Clamped share
 */
const clampShare = (fraction: number) => Math.min(Math.max(fraction, 0.15), 0.85);

/**
 * Grid template for two tracks where the first takes `fraction` of the width
 * @param fraction Share of the first track (clamped to 15-85%)
 * @returns `grid-template-columns` value
 */
export const tracks = (fraction: number) => {
  const first = clampShare(fraction);
  return `minmax(0, ${first}fr) minmax(0, ${1 - first}fr)`;
};

/**
 * Media side of the split layouts
 */
export const SPLIT_SIDES: Record<string, "left" | "right"> = {
  "iframe-left": "left",
  "iframe-right": "right",
  "image-left": "left",
  "image-right": "right",
  "media-left": "left",
  "media-right": "right",
};

/**
 * Media share of a split layout's width from its `ratio` frontmatter (15-85%, default half)
 * @param frontmatter Slide frontmatter
 * @returns Share of the media column
 */
export const mediaShare = (frontmatter: Record<string, unknown>) =>
  clampShare(parseRatio(frontmatter["ratio"], 0.5));

/**
 * Grid style of two-column layouts from their `align` and `ratio` (left column share) frontmatter
 * @param frontmatter Slide frontmatter
 * @returns Inline style
 */
export const columnsStyle = (frontmatter: Record<string, unknown>) => ({
  alignItems: ALIGN_ITEMS[String(frontmatter["align"])] ?? "start",
  gridTemplateColumns: tracks(parseRatio(frontmatter["ratio"], 0.5)),
});

/**
 * First of several candidate values that is valid
 * @param valid Valid values
 * @param candidates Candidates, in order of precedence
 * @returns First valid candidate, or `undefined`
 */
const firstValid = <T>(valid: Set<T>, ...candidates: unknown[]): T | undefined =>
  candidates.find(candidate => valid.has(candidate as T)) as T | undefined;

/**
 * Theme state for the slide this is called from (works in layouts, components and slide layers)
 * @returns Reactive theme state
 */
export const useIllinois = () => {
  const {$frontmatter, $page, $slidev} = useSlideContext();
  const {isDark} = useDarkMode();

  // Theme config with defaults applied
  const config = computed<IllinoisThemeConfig>(() => ({
    ...DEFAULTS,
    ...($slidev?.configs?.themeConfig as Partial<IllinoisThemeConfig> | undefined),
  }));

  // Slide frontmatter
  const frontmatter = computed(() => ($frontmatter ?? {}) as Record<string, unknown>);

  /**
   * Resolve an option from the slide frontmatter, then the theme config (an invalid value falls
   * through to the next source)
   * @param key Option name
   * @param valid Valid values
   * @param fallback Value used when neither is valid
   * @returns Option value
   */
  const option = <T extends string>(key: keyof IllinoisThemeConfig, valid: Set<T>, fallback: T) =>
    firstValid(valid, frontmatter.value[key], config.value[key]) ?? fallback;

  // Overall look; its preset supplies the defaults of the options below
  const look = computed(() => option("look", LOOK_NAMES, "classic"));

  /**
   * Resolve a look option from the slide frontmatter, then the theme config, then the look preset
   * @param key Option name
   * @param valid Valid values
   * @returns Option value
   */
  const lookOption = <K extends keyof LookPreset>(key: K, valid: Set<LookPreset[K]>) =>
    firstValid(valid, frontmatter.value[key], config.value[key]) ?? LOOKS[look.value][key];

  // Slide layout, without the `-right` of mirrored layouts (Slidev defaults the first slide to
  // `cover`)
  const layout = computed(() => {
    const value = baseLayout(frontmatter.value["layout"]);
    if (value !== undefined) {
      return value;
    }
    return $page.value === 1 ? "cover" : "default";
  });

  // Background image (`background` frontmatter)
  const background = computed(() => {
    const value = frontmatter.value["background"];
    return typeof value === "string" && value.length > 0 ? value : undefined;
  });

  const backgroundStyle = computed<CSSProperties>(() =>
    background.value === undefined ? {} : (handleBackground(background.value) as CSSProperties),
  );

  const accent = computed(() => lookOption("accent", ACCENTS));
  const corners = computed(() => lookOption("corners", CORNERS));
  const density = computed(() => option("density", DENSITIES, "regular"));
  const font = computed(() => option("font", FONTS, "brand"));
  const headingFont = computed(() => lookOption("headingFont", HEADING_FONTS));
  const pattern = computed(() => lookOption("pattern", PATTERNS));

  // Footer: the slide's own `chrome`, else the more restrictive of the layout default and the
  // deck-wide setting (so `chrome: none` in `themeConfig` also hides section page numbers)
  const chrome = computed<Chrome>(() => {
    const own = firstValid(CHROMES, frontmatter.value["chrome"]);
    if (own !== undefined) {
      return own;
    }
    const deck = firstValid(CHROMES, config.value.chrome) ?? "full";
    const layoutDefault = LAYOUT_DEFAULTS[layout.value]?.chrome ?? deck;
    return CHROME_ORDER.indexOf(layoutDefault) < CHROME_ORDER.indexOf(deck) ? layoutDefault : deck;
  });

  // Per-slide light/dark override (`colorSchema`)
  const schema = computed(() => {
    const value = frontmatter.value["colorSchema"];
    return value === "dark" || value === "light" ? value : undefined;
  });

  const surface = computed<Surface>(() => {
    const value = firstValid(SURFACES, frontmatter.value["surface"]);
    if (value !== undefined) {
      return value;
    }
    if (background.value !== undefined) {
      return "image";
    }

    // Layout default, falling back to the look's content surface
    const layoutDefault = LAYOUT_DEFAULTS[layout.value]?.surface;
    if (layoutDefault === "section") {
      return lookOption("sectionSurface", SURFACES);
    }
    if (layoutDefault === "title") {
      return lookOption("titleSurface", SURFACES);
    }
    return layoutDefault ?? lookOption("surface", SURFACES);
  });

  // Whether the slide's background is dark (decides which logo variants to use)
  const darkBackground = computed(() => {
    switch (surface.value) {
      case "blue":
      case "image":
      case "orange": {
        return true;
      }
      default: {
        return schema.value === undefined ? isDark.value : schema.value === "dark";
      }
    }
  });

  // Mark variant matching the slide background
  const markVariant = computed<MarkVariant>(() => {
    if (!darkBackground.value) {
      return "full";
    }
    if (surface.value === "orange" || config.value.markColor === "blue") {
      return "blue";
    }
    return "orange";
  });

  // Classes applied to layout roots and slide layers
  const classes = computed(() => [
    `il-accent-${accent.value}`,
    `il-corners-${corners.value}`,
    `il-density-${density.value}`,
    `il-heading-${headingFont.value}`,
    `il-look-${look.value}`,
    `il-surface-${surface.value}`,
    font.value === "hyperlegible" ? "il-font-hyperlegible" : "",
    schema.value === undefined ? "" : `il-schema-${schema.value}`,
  ]);

  const kicker = computed(() => {
    const value = frontmatter.value["kicker"];
    return typeof value === "string" ? value : undefined;
  });

  return {
    background,
    backgroundStyle,
    chrome,
    classes,
    config,
    darkBackground,
    frontmatter,
    kicker,
    layout,
    markVariant,
    page: $page,
    pattern,
    surface,
  };
};
