<!--
  Side-by-side comparison: header (default slot) above two labelled panels (`::left::`,
  `::right::`). Frontmatter: `emphasis` (`left` | `none` | `right`; default `right`), `labels`
  (e.g. `[Before, After]`), `ratio`.
-->

<script setup lang="ts">
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {parseRatio, tracks, useIllinois} from "#internal/theme.ts";

const {frontmatter} = useIllinois();

const emphasis = computed(() => {
  const value = frontmatter.value["emphasis"];
  return value === "left" || value === "none" ? value : "right";
});

const labels = computed(() => {
  const value = frontmatter.value["labels"];
  return Array.isArray(value) ? value.map(String) : [];
});

// `ratio` is the share of the left panel
const style = computed(() => ({
  gridTemplateColumns: tracks(parseRatio(frontmatter.value["ratio"], 0.5)),
}));
</script>

<template>
  <LayoutRoot name="compare">
    <header class="il-header">
      <Kicker />
      <slot />
    </header>
    <div class="il-cols" :style="style">
      <section class="il-compare-panel" :class="{'il-emphasis': emphasis === 'left'}">
        <p v-if="labels[0]" class="il-compare-label">{{ labels[0] }}</p>
        <slot name="left" />
      </section>
      <section class="il-compare-panel" :class="{'il-emphasis': emphasis === 'right'}">
        <p v-if="labels[1]" class="il-compare-label">{{ labels[1] }}</p>
        <slot name="right" />
      </section>
    </div>
  </LayoutRoot>
</template>
