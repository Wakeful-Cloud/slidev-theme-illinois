<!--
  Full-width header (default slot) above two columns (`::left::` and `::right::`).
  Frontmatter: `align`, `ratio` (see two-cols).
-->

<script setup lang="ts">
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {columnsStyle, useIllinois} from "#internal/theme.ts";

const {frontmatter} = useIllinois();

const style = computed(() => columnsStyle(frontmatter.value));
</script>

<template>
  <LayoutRoot name="two-cols-header">
    <header class="il-header">
      <Kicker />
      <slot />
    </header>
    <div class="il-cols" :style="style">
      <div class="col-left il-col">
        <slot name="left" />
      </div>
      <div class="col-right il-col">
        <slot name="right" />
      </div>
    </div>
  </LayoutRoot>
</template>
