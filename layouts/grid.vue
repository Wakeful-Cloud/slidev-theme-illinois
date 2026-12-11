<!--
  Grid of cells. Every top-level block after the title becomes one cell (wrap multi-part cells in a
  `<Card>` or `<div>`). Titles, kickers, `.il-lead` paragraphs and `.il-span-all` elements span the
  full width. Frontmatter: `columns` (default 3), `gap` (CSS length).
-->

<script setup lang="ts">
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {useIllinois} from "#internal/theme.ts";

const {frontmatter} = useIllinois();

const style = computed(() => {
  const {columns, gap} = frontmatter.value;
  const count = Number(columns ?? 3);

  return {
    gridTemplateColumns: `repeat(${Number.isInteger(count) && count > 0 ? count : 3}, minmax(0, 1fr))`,
    ...(typeof gap === "number" || typeof gap === "string" ? {gap: String(gap)} : {}),
  };
});
</script>

<template>
  <LayoutRoot name="grid">
    <div class="il-grid-body" :style="style">
      <Kicker />
      <slot />
    </div>
  </LayoutRoot>
</template>
