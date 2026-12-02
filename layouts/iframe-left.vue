<!--
  Content with iframe on the left (shortcut for `media-left`).
-->

<script setup lang="ts">
import Split from "#internal/split.vue";
</script>

<template>
  <Split kind="iframe" name="iframe-left" side="left">
    <slot />
    <template v-if="$slots['media']" #media>
      <slot name="media" />
    </template>
  </Split>
</template>
