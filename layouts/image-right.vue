<!--
  Content with image on the right (shortcut for `media-right`).
-->

<script setup lang="ts">
import Split from "#internal/split.vue";
</script>

<template>
  <Split kind="image" name="image-right" side="right">
    <slot />
    <template v-if="$slots['media']" #media>
      <slot name="media" />
    </template>
  </Split>
</template>
