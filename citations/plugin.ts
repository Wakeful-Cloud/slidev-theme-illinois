/**
 * @file Vite plugin exposing the deck's formatted citations as `virtual:illinois-citations`. The
 * module is recomputed whenever a markdown or bibliography file changes, so citation numbers stay
 * correct across the whole deck during development.
 */

import path from "node:path";
import type {ResolvedSlidevOptions} from "@slidev/types";
import type {Plugin} from "vite";
import {bibliographyPaths, buildCitations} from "./engine.ts";

/**
 * Citation-related `themeConfig` fields
 */
interface CitationThemeConfig {
  /**
   * Bibliography file(s)
   */
  bibliography?: string | string[];

  /**
   * Citation locale
   */
  citationLang?: string;

  /**
   * Citation style name or `.csl` path
   */
  citationStyle?: string;
}

/**
 * Resolved (internal) ID of the virtual module
 */
const RESOLVED_ID = "\0virtual:illinois-citations";

/**
 * Public ID of the virtual module
 */
const VIRTUAL_ID = "virtual:illinois-citations";

/**
 * Create the citations plugin
 * @param options Resolved Slidev options
 * @returns Vite plugin
 */
export const createCitationsPlugin = (options: ResolvedSlidevOptions): Plugin => {
  // Relative paths in the headmatter are relative to the slides file
  const root = path.dirname(path.resolve(options.entry));

  // Downloaded CSL styles and locales are cached next to the deck's dependencies
  const cacheDir = path.join(options.userRoot, "node_modules", ".cache", "slidev-theme-illinois");

  /**
   * Current citation settings (the headmatter can change while the dev server runs)
   * @returns Citation settings
   */
  const themeConfig = () => (options.data.config.themeConfig ?? {}) as CitationThemeConfig;

  /**
   * Compute the virtual module's JSON
   * @returns Serialized citation data
   */
  const compute = async () => {
    const config = themeConfig();
    const data = await buildCitations({
      bibliography: config.bibliography,
      cacheDir,
      lang: config.citationLang,
      root,
      slides: options.data.slides.map(({content, frontmatter}) => ({content, frontmatter})),
      style: config.citationStyle,
    });
    return JSON.stringify(data);
  };

  /**
   * Files the citations depend on: bibliographies and a local `.csl` style
   * @returns Absolute paths
   */
  const watchedFiles = () => {
    const config = themeConfig();
    const style = config.citationStyle?.trim();
    const files = bibliographyPaths(config.bibliography, root);
    return style?.endsWith(".csl") ? [...files, path.resolve(root, style)] : files;
  };

  // Last served JSON (used to skip no-op updates)
  let last = "";

  return {
    // Run after Slidev's own hot-update handler so `options.data` already holds the new slides
    enforce: "post",

    async handleHotUpdate(ctx) {
      // Vite reports paths with forward slashes; resolve them like the watched paths (Windows)
      if (!watchedFiles().includes(path.resolve(ctx.file)) && !ctx.file.endsWith(".md")) {
        return undefined;
      }

      const next = await compute();
      if (next === last) {
        return undefined;
      }
      last = next;

      const mod = ctx.server.moduleGraph.getModuleById(RESOLVED_ID);
      if (mod === undefined) {
        return undefined;
      }
      ctx.server.moduleGraph.invalidateModule(mod);
      return [...ctx.modules, mod];
    },

    async load(id) {
      if (id !== RESOLVED_ID) {
        return undefined;
      }

      for (const file of watchedFiles()) {
        this.addWatchFile(file);
      }

      last = await compute();

      // Not as an object literal: there, a `__proto__` key would set the object's prototype
      // instead of adding an entry
      return `export default JSON.parse(${JSON.stringify(last)})`;
    },

    name: "slidev-theme-illinois:citations",

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
  };
};
