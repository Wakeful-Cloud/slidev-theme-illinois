<!--
  Content with media on the left: an image, video or iframe (`image` / `video` / `iframe`
  frontmatter) or anything in the `::media::` slot. See internal/split.vue for options.
-->

<script setup lang="ts">
import Split from "#internal/split.vue";
</script>

<template>
  <Split name="media-left" side="left">
    <slot />
    <template v-if="$slots['media']" #media>
      <slot name="media" />
    </template>
  </Split>
</template>
