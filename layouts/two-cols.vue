<!--
  Two columns. The default slot (and `::left::`) fill the left column, `::right::` the right one.
  Frontmatter: `align` (`bottom` | `center` | `top`), `ratio` (left column share, e.g. `1/3`,
  `60%`; default `1/2`).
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
  <LayoutRoot name="two-cols">
    <div class="il-cols" :style="style">
      <div class="col-left il-col">
        <Kicker />
        <slot />
        <slot name="left" />
      </div>
      <div class="col-right il-col">
        <slot name="right" />
      </div>
    </div>
  </LayoutRoot>
</template>
