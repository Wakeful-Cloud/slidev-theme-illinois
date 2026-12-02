<!--
  One big idea. `align: center` centers the text (`statement-right` right-aligns it); `*emphasis*` in the title is highlighted.
-->

<script setup lang="ts">
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {useIllinois} from "#internal/theme.ts";

const {mirrored = false} = defineProps<{
  /**
   * Mirror the layout horizontally (set by the `-right` variant)
   */
  mirrored?: boolean;
}>();

const {frontmatter} = useIllinois();

const centered = computed(() => frontmatter.value["align"] === "center");
</script>

<template>
  <LayoutRoot :class="{'il-centered': centered, 'il-mirrored': mirrored}" name="statement">
    <div class="il-statement-body">
      <Kicker />
      <slot />
    </div>
  </LayoutRoot>
</template>
