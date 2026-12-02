<!--
  Free-form canvas for positioning elements by hand (with `v-drag`). `guides: true` overlays a
  dot grid to help align elements while editing.
-->

<script setup lang="ts">
import {computed} from "vue";
import LayoutRoot from "#internal/layout-root.vue";
import {useIllinois} from "#internal/theme.ts";

const {frontmatter} = useIllinois();

const guides = computed(() => frontmatter.value["guides"] === true);
</script>

<template>
  <LayoutRoot name="canvas">
    <div v-if="guides" aria-hidden="true" class="il-canvas-guides" />
    <slot />
  </LayoutRoot>
</template>
