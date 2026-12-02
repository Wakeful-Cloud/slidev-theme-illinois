<!--
  Flat content card. `tone`: `accent` (accent rule on top) | `outline` (hairline) | `panel`
  (default, tinted fill) | `plain`. Optional `label` (small uppercase label) and `title`.
-->

<script setup lang="ts">
const {
  label,
  title,
  tone = "panel",
} = defineProps<{
  /**
   * Small uppercase label above the title
   */
  label?: string;

  /**
   * Card title
   */
  title?: string;

  /**
   * Visual style
   */
  tone?: "accent" | "outline" | "panel" | "plain";
}>();
</script>

<template>
  <div class="il-card" :class="`il-card-${tone}`">
    <p v-if="label" class="il-card-label">{{ label }}</p>
    <h3 v-if="title" class="il-card-title">{{ title }}</h3>
    <div class="il-card-body">
      <slot />
    </div>
  </div>
</template>
