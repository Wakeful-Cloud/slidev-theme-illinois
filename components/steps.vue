<!--
  Numbered process / timeline. `items`: strings or `{title, text}`; `current` (1-based)
  highlights one step and dims later ones; `vertical` stacks steps.
-->

<script setup lang="ts">
import {computed} from "vue";

/**
 * A single step
 */
interface Step {
  /**
   * Description below the title
   */
  text?: string;

  /**
   * Step title
   */
  title: string;
}

const {
  current,
  items,
  vertical = false,
} = defineProps<{
  /**
   * Highlighted step (1-based); later steps are dimmed
   */
  current?: number;

  /**
   * Steps, as titles or `{text, title}` objects
   */
  items: (Step | string)[];

  /**
   * Stack the steps vertically
   */
  vertical?: boolean;
}>();

const steps = computed<Step[]>(() =>
  items.map(item => (typeof item === "string" ? {title: item} : item)),
);

/**
 * State class of a step relative to `current`
 * @param index 0-based step index
 * @returns Class name
 */
const state = (index: number) => {
  if (current === undefined) {
    return "";
  }
  if (index + 1 === current) {
    return "il-current";
  }
  return index + 1 < current ? "il-done" : "il-todo";
};
</script>

<template>
  <ol
    class="il-steps"
    :class="{'il-steps-vertical': vertical}"
    :style="{'--il-steps': steps.length}"
  >
    <li v-for="(step, index) in steps" :key="index" class="il-step" :class="state(index)">
      <span class="il-step-number">{{ String(index + 1).padStart(2, "0") }}</span>
      <span class="il-step-title">{{ step.title }}</span>
      <span v-if="step.text" class="il-step-text">{{ step.text }}</span>
    </li>
  </ol>
</template>
