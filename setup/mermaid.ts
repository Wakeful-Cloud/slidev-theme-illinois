/**
 * @file Mermaid setup. Diagrams are rendered inside a shadow root, so page CSS cannot reach them,
 * but CSS custom properties still inherit: `themeCSS` maps the slide's surface tokens onto Mermaid's
 * elements, so diagrams follow the surface (blue, tint, ...) and dark mode.
 */

import {defineMermaidSetup} from "@slidev/types";

/**
 * Body font stack
 */
const FONT = '"Source Sans 3 Variable", "Source Sans 3", Arial, sans-serif';

/**
 * CSS injected into every diagram
 */
const THEME_CSS = `
  /* Nodes */
  .actor, .classGroup rect, .labelBox, .node circle, .node ellipse, .node path, .node polygon,
  .node rect, .stateGroup rect {
    fill: var(--il-panel-strong) !important;
    filter: none !important;
    stroke: var(--il-heading) !important;
    stroke-width: 1.5px !important;
  }
  .node, .node * {
    filter: none !important;
  }

  /* Text */
  .edgeLabel, .label, .label text, .labelText, .loopText, .messageText, .nodeLabel, .noteText,
  span, text.actor {
    color: var(--il-fg) !important;
    fill: var(--il-fg) !important;
    font-family: var(--il-font-body) !important;
  }

  /* Edge labels */
  .edgeLabel, .edgeLabel p, .edgeLabel rect, .edgeLabel span, .labelBkg {
    background: var(--il-bg) !important;
    background-color: var(--il-bg) !important;
    fill: var(--il-bg) !important;
  }

  /* Edges */
  .actor-line, .flowchart-link, .messageLine0, .messageLine1, .relation, .transition {
    stroke: var(--il-muted) !important;
  }
  .arrowheadPath, marker path {
    fill: var(--il-muted) !important;
    stroke: var(--il-muted) !important;
  }

  /* Groups and notes */
  .cluster rect {
    fill: var(--il-panel) !important;
    stroke: var(--il-rule-color) !important;
  }
  .note {
    fill: var(--il-panel) !important;
    stroke: var(--il-accent) !important;
  }
`;

export default defineMermaidSetup(() => ({
  fontFamily: FONT,
  theme: "base",
  themeCSS: THEME_CSS,
  themeVariables: {
    fontFamily: FONT,
    fontSize: "16px",
  },
}));
