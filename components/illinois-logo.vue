<!--
  Official Illinois mark. `kind`: `block-i` (default) | `formal` | `vertical` | `wordmark`.
  `variant`: `auto` (picks the right version for the slide background) | `blue` | `full` |
  `orange`. Size it with `height` (CSS length) or a class.
-->

<script setup lang="ts">
import {computed} from "vue";
import {type MarkKind, markUrl, type MarkVariant, useIllinois} from "#internal/theme.ts";

const {
  height,
  kind = "block-i",
  variant = "auto",
} = defineProps<{
  /**
   * Rendered height (CSS length)
   */
  height?: string;

  /**
   * Which mark to show
   */
  kind?: MarkKind;

  /**
   * Color variant (`auto` matches the slide background)
   */
  variant?: "auto" | MarkVariant;
}>();

const {markVariant} = useIllinois();

const src = computed(() => markUrl(kind, variant === "auto" ? markVariant.value : variant));
</script>

<template>
  <img
    alt="University of Illinois Urbana-Champaign"
    class="il-logo"
    :class="`il-mark-${kind}`"
    :src="src"
    :style="height ? {height} : undefined"
  />
</template>
