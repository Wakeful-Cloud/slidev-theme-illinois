<!--
  Appendix / backup-slides divider. Slides after it are numbered A1, A2, ... `appendix-right`
  right-aligns the title.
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
  <LayoutRoot :class="{'il-mirrored': mirrored}" name="appendix">
    <div class="il-appendix-body">
      <Kicker />
      <slot />
    </div>
  </LayoutRoot>
</template>
