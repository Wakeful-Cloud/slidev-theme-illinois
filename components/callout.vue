<!--
  Highlighted note. `type`: `important` | `note` (default) | `question` | `tip` | `warning`.
  `title` overrides the label (`title=""` hides it).
-->

<script setup lang="ts">
import {computed} from "vue";

const {title, type = "note"} = defineProps<{
  /**
   * Label above the text (defaults to the type's name; `""` hides it)
   */
  title?: string;

  /**
   * Kind of note
   */
  type?: "important" | "note" | "question" | "tip" | "warning";
}>();

/**
 * Default label per type
 */
const LABELS = {
  important: "Important",
  note: "Note",
  question: "Question",
  tip: "Tip",
  warning: "Warning",
};

const label = computed(() => title ?? LABELS[type]);
</script>

<template>
  <aside class="il-callout" :class="`il-callout-${type}`">
    <p v-if="label" class="il-callout-label">{{ label }}</p>
    <div class="il-callout-body">
      <slot />
    </div>
  </aside>
</template>
