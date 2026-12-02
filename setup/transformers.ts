/**
 * @file Markdown transformer that rewrites Pandoc-style citations (`[@key]`,
 * `[see @a; @b, p. 3]`) into `<Cite>` components.
 */

import {defineTransformersSetup} from "@slidev/types";
import {findCitations} from "#citations/syntax.ts";

export default defineTransformersSetup(() => ({
  pre: [
    ctx => {
      for (const match of findCitations(ctx.s.original)) {
        // The items are URI-encoded JSON so they survive as a static attribute value. Nothing
        // written here contains a quote (`'` is the only one `encodeURIComponent` leaves), so a
        // citation that is rewritten inside a quoted attribute after all cannot end that attribute
        const items = encodeURIComponent(JSON.stringify(match.items)).replaceAll("'", "%27");
        ctx.s.overwrite(match.start, match.end, `<Cite items=${items} />`);
      }
    },
  ],
}));
