/**
 * @file UnoCSS theme: brand colors (`text-il-orange`, `bg-il-blue`, ...) and surface-aware tokens
 * (`text-accent`, `text-muted`, `bg-panel`, `border-rule`, ...).
 */

import {defineUnoSetup} from "@slidev/types";

export default defineUnoSetup(() => ({
  theme: {
    colors: {
      // Surface-aware tokens (follow the slide surface and dark mode): accent, heading, muted,
      // panel, rule. Brand colors (brand.illinois.edu): il-*. `accent` is the small-text shade,
      // which meets the contrast ratios for text and graphics alike
      accent: "var(--il-accent-text)",
      heading: "var(--il-heading)",
      il: {
        altgeld: "#c84113",
        arches: "#009fd4",
        berry: "#5c0e41",
        blue: "#13294b",
        earth: "#7d3e13",
        harvest: "#fcb316",
        industrial: "#1d58a7",
        orange: "#ff5f05",
        patina: "#007e8e",
        prairie: "#006230",
        storm: "#707372",
      },
      muted: "var(--il-muted)",
      panel: "var(--il-panel)",
      rule: "var(--il-rule-color)",
    },
  },
}));
