<!--
  Agenda / outline. Lists the deck's `section` slides automatically (or `items` frontmatter); sections
  with `hideInToc: true` and sections after the `appendix` are skipped.
  When placed between sections, the upcoming section is highlighted as the current one (like
  `<Steps current>`); `current: false` disables this, `current: 2` highlights a specific item
  (1-based).
-->

<script setup lang="ts">
import {useSlideContext} from "@slidev/client";
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {listedSections, useIllinois} from "#internal/theme.ts";

/**
 * An agenda entry
 */
interface Item {
  /**
   * Displayed number
   */
  label: string;

  /**
   * Route number of the section slide (automatic items only)
   */
  no?: number;

  /**
   * Item text
   */
  title: string;
}

const {$nav} = useSlideContext();
const {frontmatter, page} = useIllinois();

const items = computed<Item[]>(() => {
  const value = frontmatter.value["items"];
  if (Array.isArray(value)) {
    return value.map((item, index) => ({
      label: String(index + 1).padStart(2, "0"),
      title: String(item),
    }));
  }
  return listedSections($nav.value.slides);
});

// Index of the highlighted item (-1 for none)
const current = computed(() => {
  const value = frontmatter.value["current"];
  if (value === false) {
    return -1;
  }
  if (typeof value === "number") {
    return value - 1;
  }

  // Highlight the next section, but only once at least one section has passed
  const passed = items.value.some(item => item.no !== undefined && item.no < page.value);
  if (!passed) {
    return -1;
  }
  return items.value.findIndex(item => item.no !== undefined && item.no > page.value);
});
</script>

<template>
  <LayoutRoot name="agenda">
    <header class="il-header">
      <Kicker />
      <slot />
    </header>
    <ol class="il-agenda-list" :class="{'il-agenda-has-current': current >= 0}">
      <li v-for="(item, index) in items" :key="index" :class="{'il-current': index === current}">
        <span class="il-agenda-number">{{ item.label }}</span>
        <span class="il-agenda-title">{{ item.title }}</span>
      </li>
    </ol>
  </LayoutRoot>
</template>
