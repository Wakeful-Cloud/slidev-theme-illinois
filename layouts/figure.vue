<!--
  One large figure (chart, diagram, screenshot) with title, caption and source.
  The figure is either `image` frontmatter or the content after the title (an image, mermaid
  diagram, table, ...). Caption: `caption` frontmatter or the `::caption::` slot (supports
  citations). Frontmatter `source` adds a muted source line; `alt` describes the `image`.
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
const source = computed(() => frontmatter.value["source"] as string | undefined);

const image = computed(() => {
  const value = frontmatter.value["image"];
  return typeof value === "string" ? resolveAssetUrl(value) : undefined;
});
</script>

<template>
  <LayoutRoot name="figure">
    <figure class="il-figure-body">
      <Kicker />
      <div class="il-figure-main">
        <slot />
        <img v-if="image" :alt="alt" class="il-figure-image" :src="image" />
      </div>
      <figcaption v-if="caption || source || $slots['caption']" class="il-figure-caption">
        <slot name="caption">
          <span v-if="caption">{{ caption }}</span>
        </slot>
        <span v-if="source" class="il-figure-source">{{ source }}</span>
      </figcaption>
    </figure>
  </LayoutRoot>
</template>
