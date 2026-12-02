<!--
  Bibliography slide. Frontmatter: `all`, `columns`, `fit`, `from`, `keys`, `to` (see
  `<Bibliography>`).
-->

<script setup lang="ts">
import {computed} from "vue";
import Bibliography from "#components/bibliography.vue";
import {splitKeys} from "#internal/citations.ts";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {useIllinois} from "#internal/theme.ts";

const {frontmatter} = useIllinois();

// <Bibliography> props from frontmatter (invalid values are ignored)
const options = computed(() => {
  const {all, columns, fit, from, keys, to} = frontmatter.value;
  return {
    all: all === true,
    columns: typeof columns === "number" ? columns : 1,
    fit: fit !== false,
    ...(typeof from === "number" ? {from} : {}),
    ...(typeof keys === "string" || Array.isArray(keys) ? {keys: splitKeys(keys) ?? []} : {}),
    ...(typeof to === "number" ? {to} : {}),
  };
});
</script>

<template>
  <LayoutRoot name="references">
    <Kicker />
    <slot />
    <Bibliography class="il-references-list" v-bind="options" />
  </LayoutRoot>
</template>
