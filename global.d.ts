/**
 * @file Ambient module declaration for the citations virtual module (SVG imports are typed by
 * `vite/client`).
 */

declare module "virtual:illinois-citations" {
  import type {CitationData} from "#citations/engine.ts";

  /**
   * Formatted citations for the current deck
   */
  const data: CitationData;
  export default data;
}
