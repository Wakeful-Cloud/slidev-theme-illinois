<!--
  A key number with a label, e.g. `<Stat value="87%" label="of students passed" />`.
  `note` adds a small source/context line; `accent: false` uses the heading color.
-->

<script setup lang="ts">
const {
  accent = true,
  label,
  note,
  value,
} = defineProps<{
  /**
   * Use the accent color for the value
   */
  accent?: boolean;

  /**
   * Label below the value (or use the default slot)
   */
  label?: string;

  /**
   * Small source or context line
   */
  note?: string;

  /**
   * The number (or short text) to highlight
   */
  value: number | string;
}>();
</script>

<template>
  <div class="il-stat" :class="{'il-stat-accent': accent}">
    <span class="il-stat-value">{{ value }}</span>
    <span v-if="label || $slots['default']" class="il-stat-label">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="note" class="il-stat-note">{{ note }}</span>
  </div>
</template>
