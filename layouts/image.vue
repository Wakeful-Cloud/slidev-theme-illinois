<!--
  Full-bleed image with optional overlaid text.
  Frontmatter: `alt` (image description), `caption` (credit line), `fit`
  (`contain` | `cover`), `image` (or `background`),
  `position` (`bottom-left` default, `bottom-right`, `center`, `top-left`, `top-right`), `scrim`
  (`full` | `gradient` default | `none`).
-->

<script setup lang="ts">
import {resolveAssetUrl} from "@slidev/client";
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {altText, useIllinois} from "#internal/theme.ts";

const {frontmatter} = useIllinois();

const alt = computed(() => altText(frontmatter.value));
const caption = computed(() => frontmatter.value["caption"] as string | undefined);
const fit = computed(() => (frontmatter.value["fit"] === "contain" ? "contain" : "cover"));
const position = computed(() => String(frontmatter.value["position"] ?? "bottom-left"));
const scrim = computed(() => String(frontmatter.value["scrim"] ?? "gradient"));

const src = computed(() => {
  const value = frontmatter.value["image"] ?? frontmatter.value["background"];
  return typeof value === "string" ? resolveAssetUrl(value) : undefined;
});
</script>

<template>
  <LayoutRoot :class="[`il-position-${position}`, `il-scrim-${scrim}`]" name="image" own-background>
    <img v-if="src" :alt="alt" class="il-image-media" :class="`il-fit-${fit}`" :src="src" />
    <div aria-hidden="true" class="il-image-scrim" />
    <div class="il-image-content">
      <Kicker />
      <slot />
    </div>
    <p v-if="caption" class="il-image-caption">{{ caption }}</p>
  </LayoutRoot>
</template>
