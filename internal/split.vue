<!--
  Content + media split, shared by the media-left / media-right / image-left / image-right /
  iframe-left / iframe-right layouts.

  Frontmatter:
  - `alt`: description of the image (title of the iframe)
  - `caption`: small caption, over the bottom of an image, video or iframe, or under the
    `::media::` slot content
  - `fit`: `contain` | `cover` (default)
  - `frame`: `bleed` (edge to edge, default) | `inset` (inside the slide margins, rounded)
  - `image` | `iframe` (or `url`, like Slidev's iframe layouts) | `video`: media source (or use the
    `::media::` slot for anything else). Iframes are sandboxed (see `IFRAME_SANDBOX`); a page that
    needs more goes into the `::media::` slot as an `<iframe>` of its own
  - `mediaBackground`: background of the media panel (color)
  - `ratio`: media share of the width (default `1/2`)
-->

<script setup lang="ts">
import {resolveAssetUrl} from "@slidev/client";
import {computed} from "vue";
import Kicker from "./kicker.vue";
import LayoutRoot from "./layout-root.vue";
import {altText, mediaShare, safeUrl, tracks, useIllinois} from "./theme.ts";

/**
 * Supported media types
 */
type MediaKind = "iframe" | "image" | "video";

/**
 * What an embedded page may do: run scripts, keep its own storage and logins, submit forms, open
 * links in new tabs and present (e.g. video players). Left out on purpose: navigating the deck away
 * (`allow-top-navigation`), dialogs that block the presentation (`allow-modals`) and downloads
 */
const IFRAME_SANDBOX = [
  "allow-forms",
  "allow-popups",
  "allow-popups-to-escape-sandbox",
  "allow-presentation",
  "allow-same-origin",
  "allow-scripts",
].join(" ");

const {kind, name, side} = defineProps<{
  /**
   * Media type to read from frontmatter (defaults to whichever is set)
   */
  kind?: MediaKind;

  /**
   * Layout name
   */
  name: string;

  /**
   * Media side
   */
  side: "left" | "right";
}>();

const {frontmatter} = useIllinois();

const alt = computed(() => altText(frontmatter.value));
const caption = computed(() => frontmatter.value["caption"] as string | undefined);
const fit = computed(() => (frontmatter.value["fit"] === "contain" ? "contain" : "cover"));
const frame = computed(() => (frontmatter.value["frame"] === "inset" ? "inset" : "bleed"));
const mediaFraction = computed(() => mediaShare(frontmatter.value));

// First media source set in frontmatter (`url` is accepted as an alias of `iframe`)
const media = computed(() => {
  const kinds: MediaKind[] = kind === undefined ? ["image", "video", "iframe"] : [kind];

  for (const candidate of kinds) {
    const value =
      frontmatter.value[candidate] ??
      (candidate === "iframe" ? frontmatter.value["url"] : undefined);
    if (typeof value === "string" && value.length > 0) {
      if (candidate !== "iframe") {
        return {kind: candidate, src: resolveAssetUrl(value)};
      }

      // An iframe runs its source: only web pages
      const src = safeUrl(value);
      if (src !== undefined) {
        return {kind: candidate, src};
      }
    }
  }

  return undefined;
});

// The grid's first track is whichever column comes first visually
const gridStyle = computed(() => ({
  gridTemplateColumns:
    side === "left" ? tracks(mediaFraction.value) : tracks(1 - mediaFraction.value),
}));

const mediaStyle = computed(() => {
  const background = frontmatter.value["mediaBackground"];
  return typeof background === "string" ? {background} : {};
});
</script>

<template>
  <LayoutRoot
    class="il-split"
    :class="[`il-split-${frame}`, `il-split-${side}`, {'il-split-slot': !media}]"
    :name="name"
    :style="gridStyle"
  >
    <div class="il-split-content">
      <Kicker />
      <slot />
    </div>

    <figure class="il-split-media">
      <div class="il-split-panel" :style="mediaStyle">
        <slot name="media">
          <img
            v-if="media?.kind === 'image'"
            :alt="alt"
            :class="`il-fit-${fit}`"
            :src="media.src"
          />
          <video
            v-else-if="media?.kind === 'video'"
            autoplay
            :class="`il-fit-${fit}`"
            loop
            muted
            playsinline
            :src="media.src"
          />
          <iframe
            v-else-if="media?.kind === 'iframe'"
            referrerpolicy="strict-origin-when-cross-origin"
            :sandbox="IFRAME_SANDBOX"
            :src="media.src"
            :title="alt || 'Embedded page'"
          />
        </slot>
        <figcaption v-if="caption" class="il-split-caption">{{ caption }}</figcaption>
      </div>
    </figure>
  </LayoutRoot>
</template>
