/**
 * @file Code highlighting: light and dark Illinois themes derived from the brand palette (Altgeld
 * and orange keywords, Industrial blue functions and types, Berry-tinted strings, Earth numbers).
 * Every color meets 4.5:1 on every surface's `--il-code-bg`. Monaco editors use the same themes;
 * backgrounds come from the theme's surface tokens.
 */

import {defineShikiSetup, type ShikiSetupReturn} from "@slidev/types";

/**
 * Colors of a highlighting theme
 */
interface Palette {
  /**
   * Comments
   */
  comment: string;

  /**
   * Default text and variables
   */
  fg: string;

  /**
   * Functions, types, classes and tags
   */
  fn: string;

  /**
   * Keywords and storage modifiers
   */
  keyword: string;

  /**
   * Numbers, constants and attributes
   */
  number: string;

  /**
   * Punctuation and operators
   */
  punctuation: string;

  /**
   * Strings
   */
  string: string;
}

/**
 * Build a TextMate theme from a palette
 * @param name Theme name
 * @param type Light or dark
 * @param palette Colors
 * @returns Theme registration
 */
const illinoisTheme = (name: string, type: "dark" | "light", palette: Palette) => ({
  // Editor colors apply to `{monaco}` blocks: no current-line bar and no rainbow brackets
  colors: {
    "editor.background": "#00000000",
    "editor.foreground": palette.fg,
    "editor.lineHighlightBackground": "#00000000",
    "editor.lineHighlightBorder": "#00000000",
    ...Object.fromEntries(
      [1, 2, 3, 4, 5, 6].map(level => [
        `editorBracketHighlight.foreground${level}`,
        palette.punctuation,
      ]),
    ),
  },
  name,
  tokenColors: [
    {settings: {foreground: palette.fg}},
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: {fontStyle: "italic", foreground: palette.comment},
    },
    {
      scope: [
        "keyword",
        "markup.heading",
        "storage",
        "storage.modifier",
        "storage.type",
        "variable.language",
      ],
      settings: {foreground: palette.keyword},
    },
    {
      scope: [
        "entity.name.class",
        "entity.name.function",
        "entity.name.tag",
        "entity.name.type",
        "entity.other.inherited-class",
        "meta.function-call",
        "support.class",
        "support.function",
        "support.type",
      ],
      settings: {foreground: palette.fn},
    },
    {
      scope: ["markup.inline.raw", "punctuation.definition.string", "string"],
      settings: {foreground: palette.string},
    },
    {
      scope: [
        "constant.character",
        "constant.language",
        "constant.numeric",
        "constant.other",
        "entity.other.attribute-name",
        "support.constant",
      ],
      settings: {foreground: palette.number},
    },
    {
      scope: ["keyword.operator", "meta.brace", "punctuation"],
      settings: {foreground: palette.punctuation},
    },
  ],
  type,
});

export default defineShikiSetup((): ShikiSetupReturn => ({
  themes: {
    dark: illinoisTheme("illinois-dark", "dark", {
      comment: "#9eabbf",
      fg: "#e3e8ef",
      fn: "#8fb3e8",
      keyword: "#ff8a4c",
      number: "#ffc49b",
      punctuation: "#aab6c8",
      string: "#f0b3d4",
    }),
    light: illinoisTheme("illinois-light", "light", {
      comment: "#5a6577",
      fg: "#1c2a3f",
      fn: "#1d58a7",
      keyword: "#b5390d",
      number: "#7d3e13",
      punctuation: "#5a6577",
      string: "#8a1c5f",
    }),
  },
}));
