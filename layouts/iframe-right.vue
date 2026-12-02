<!--
  Content with iframe on the right (shortcut for `media-right`).
-->

<script setup lang="ts">
import Split from "#internal/split.vue";
</script>

<template>
  <Split kind="iframe" name="iframe-right" side="right">
    <slot />
    <template v-if="$slots['media']" #media>
      <slot name="media" />
    </template>
  </Split>
</template>
