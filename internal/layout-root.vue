<!--
  Shared root for every theme layout: applies surface, density, font and the `background` image
  (with a scrim). Layouts that draw their own image (`image`) set `own-background`.
-->

<script setup lang="ts">
import {computed, type StyleValue, useAttrs} from "vue";
import {useIllinois} from "./theme.ts";

// Slidev passes every frontmatter field to layouts as attributes; only `class` and `style` are
// forwarded
defineOptions({inheritAttrs: false});

const {name, ownBackground = false} = defineProps<{
  /**
   * Layout name (adds an `il-<name>` class)
   */
  name: string;

  /**
   * The layout draws the `background` image itself
   */
  ownBackground?: boolean;
}>();

const attrs = useAttrs();
const {background, backgroundStyle, classes} = useIllinois();

// Draw the `background` frontmatter image (with a scrim) unless the layout does
const showBackground = computed(() => background.value !== undefined && !ownBackground);
</script>

<template>
  <div
    class="slidev-layout il-layout"
    :class="[`il-${name}`, classes, attrs['class']]"
    :style="[showBackground ? backgroundStyle : {}, attrs['style'] as StyleValue]"
  >
    <div v-if="showBackground" aria-hidden="true" class="il-scrim" />
    <slot />
  </div>
</template>
