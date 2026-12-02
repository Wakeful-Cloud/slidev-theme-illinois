<!--
  Content with media on the right: an image, video or iframe (`image` / `video` / `iframe`
  frontmatter) or anything in the `::media::` slot. See internal/split.vue for options.
-->

<script setup lang="ts">
import Split from "#internal/split.vue";
</script>

<template>
  <Split name="media-right" side="right">
    <slot />
    <template v-if="$slots['media']" #media>
      <slot name="media" />
    </template>
  </Split>
</template>
