<!--
  Big numbers. A single fact: `# 87%` followed by a short label. Several facts: a row of `<Stat>`
  components. `fact-right` right-aligns the content.
-->

<script setup lang="ts">
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";

const {mirrored = false} = defineProps<{
  /**
   * Mirror the layout horizontally (set by the `-right` variant)
   */
  mirrored?: boolean;
}>();
</script>

<template>
  <LayoutRoot :class="{'il-mirrored': mirrored}" name="fact">
    <div class="il-fact-body">
      <Kicker />
      <slot />
    </div>
  </LayoutRoot>
</template>
