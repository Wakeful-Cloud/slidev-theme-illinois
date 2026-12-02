<!--
  Section divider. Sections are numbered automatically (01, 02, ...), matching the agenda: sections
  with `hideInToc: true` are not counted and repeat the number of the section they are in, and
  sections after the `appendix` are not numbered. `number: false` hides the number, `number: 3`
  or `number: "A"` sets it explicitly (also in the agenda). `pattern` overrides the background
  pattern (`dots` | `grid` | `lines` | `none`). `section-right` mirrors it (text on
  the right).
-->

<script setup lang="ts">
import {useSlideContext} from "@slidev/client";
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import Pattern from "#internal/pattern.vue";
import {appendixStart, listedSections, sectionLabel, useIllinois} from "#internal/theme.ts";

const {mirrored = false} = defineProps<{
  /**
   * Mirror the layout horizontally (set by the `-right` variant)
   */
  mirrored?: boolean;
}>();

const {$nav} = useSlideContext();
const {frontmatter, page} = useIllinois();

// Number shown in the agenda. Sections hidden from the agenda repeat the number of the section
// they are in; sections in the appendix have no automatic number.
const number = computed(() => {
  const value = frontmatter.value["number"];
  if (value !== undefined) {
    return sectionLabel(value, 1);
  }

  const appendix = appendixStart($nav.value.slides);
  if (appendix !== undefined && page.value > appendix) {
    return undefined;
  }
  return listedSections($nav.value.slides).findLast(entry => entry.no <= page.value)?.label ?? "01";
});
</script>

<template>
  <LayoutRoot :class="{'il-mirrored': mirrored}" name="section">
    <Pattern />
    <div class="il-section-body">
      <span v-if="number" class="il-section-number">{{ number }}</span>
      <Kicker />
      <slot />
    </div>
  </LayoutRoot>
</template>
