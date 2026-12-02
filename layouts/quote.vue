<!--
  Pull quote. The slide content is the quote; `author` and `role` frontmatter (or the
  `::attribution::` slot) add the attribution. `quote-right` right-aligns the quote.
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

const author = computed(() => frontmatter.value["author"] as string | undefined);
const role = computed(() => frontmatter.value["role"] as string | undefined);
</script>

<template>
  <LayoutRoot :class="{'il-mirrored': mirrored}" name="quote">
    <figure class="il-quote-body">
      <Kicker />
      <span aria-hidden="true" class="il-quote-mark">&ldquo;</span>
      <blockquote class="il-quote-text">
        <slot />
      </blockquote>
      <figcaption v-if="author || role || $slots['attribution']" class="il-quote-attribution">
        <slot name="attribution">
          <span v-if="author" class="il-quote-author">{{ author }}</span>
          <span v-if="role">{{ role }}</span>
        </slot>
      </figcaption>
    </figure>
  </LayoutRoot>
</template>
