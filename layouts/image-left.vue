<!--
  Content with image on the left (shortcut for `media-left`).
-->

<script setup lang="ts">
import Split from "#internal/split.vue";
</script>

<template>
  <Split kind="image" name="image-left" side="left">
    <slot />
    <template v-if="$slots['media']" #media>
      <slot name="media" />
    </template>
  </Split>
</template>
