<!--
  Animated LaTeX, like Magic Move for code: each click morphs the equation into the next step.
  Symbols shared by both steps glide to their new positions; the others fade out or in.

  `<MathMorph :steps="['(a + b)^2', 'a^2 + 2ab + b^2']" />`
  Props: `steps` (LaTeX strings), `at` (click of the first morph, default `+1`), `display` (display
  math, default `true`), `duration` (milliseconds, default 700).
-->

<script setup lang="ts">
import {useSlideContext} from "@slidev/client";
import katex from "katex";
// Slidev only loads KaTeX's stylesheet when the slides contain `$` math
import "katex/dist/katex.min.css";
import {computed, nextTick, onMounted, onUnmounted, ref, watch} from "vue";

/**
 * A symbol of the rendered equation and where it is
 */
interface Glyph {
  /**
   * Rendered element
   */
  el: HTMLElement;

  /**
   * Matching key: the symbol's text, or its kind for rules and SVG parts
   */
  key: string;

  /**
   * Position on screen
   */
  rect: DOMRect;
}

const {
  at = "+1",
  display = true,
  duration = 700,
  steps,
} = defineProps<{
  /**
   * Click of the first morph (Slidev click syntax, e.g. `+1` or `3`)
   */
  at?: number | string;

  /**
   * Render as display math (centered, larger)
   */
  display?: boolean;

  /**
   * Animation duration (ms)
   */
  duration?: number;

  /**
   * LaTeX of each step
   */
  steps: string[];
}>();

const {$clicksContext: clicks} = useSlideContext();

// Unique click-registration ID
const id = `il-math-morph-${Math.random().toString(36).slice(2)}`;

const container = ref<HTMLElement>();
const current = ref(0);

const html = computed(() =>
  steps.map(tex => katex.renderToString(tex, {displayMode: display, throwOnError: false})),
);

/**
 * Symbols of the rendered equation (text leaves, fraction bars and SVG parts such as radicals)
 * @returns Glyphs in document order
 */
const glyphs = (): Glyph[] => {
  const root = container.value?.querySelector(".katex-html");
  if (!root) {
    return [];
  }

  const result: Glyph[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("span, svg")) {
    const text = el.children.length === 0 ? (el.textContent ?? "").trim() : "";
    let key = "";
    if (text) {
      key = `t:${text}`;
    } else if (el.classList.contains("frac-line")) {
      key = "frac-line";
    } else if (el.tagName.toLowerCase() === "svg") {
      key = "svg";
    }
    if (key) {
      result.push({el, key, rect: el.getBoundingClientRect()});
    }
  }
  return result;
};

/**
 * Pair glyphs of two steps with the longest common subsequence of their keys (keeps order)
 * @param before Glyphs of the previous step
 * @param after Glyphs of the next step
 * @returns Pairs of indices `[before, after]`
 */
const match = (before: Glyph[], after: Glyph[]): [number, number][] => {
  const rows = before.length + 1;
  const cols = after.length + 1;
  const table = Array.from({length: rows}, () => Array.from<number>({length: cols}).fill(0));

  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      table[i]![j] =
        before[i]!.key === after[j]!.key
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
    }
  }

  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < before.length && j < after.length) {
    if (before[i]!.key === after[j]!.key) {
      pairs.push([i, j]);
      i++;
      j++;
    } else if (table[i + 1]![j]! >= table[i]![j + 1]!) {
      i++;
    } else {
      j++;
    }
  }
  return pairs;
};

/**
 * Switch to another step, animating the change
 * @param next Step index
 * @param animate Whether to animate (skipped on the first render)
 */
const show = async (next: number, animate: boolean) => {
  const root = container.value;
  if (!root || next === current.value || !animate) {
    current.value = next;
    return;
  }

  // Slides are scaled; convert screen distances into slide pixels
  const scale = root.getBoundingClientRect().width / root.offsetWidth || 1;

  // Ghosts are positioned relative to their own layer
  const layer = root.querySelector<HTMLElement>(".il-math-morph-ghosts");
  const origin = layer?.getBoundingClientRect() ?? root.getBoundingClientRect();
  const before = glyphs();

  // Snapshots of the old glyphs, faded out in place
  const ghosts = before.map(glyph => {
    const ghost = glyph.el.cloneNode(true) as HTMLElement;
    const style = getComputedStyle(glyph.el);
    // Same box as the original glyph (its line box would otherwise shift the glyph vertically)
    const height = `${glyph.rect.height / scale}px`;
    Object.assign(ghost.style, {
      color: style.color,
      font: style.font,
      height,
      left: `${(glyph.rect.left - origin.left) / scale}px`,
      lineHeight: height,
      margin: "0",
      position: "absolute",
      top: `${(glyph.rect.top - origin.top) / scale}px`,
    });
    return ghost;
  });

  current.value = next;
  await nextTick();

  const after = glyphs();
  const pairs = match(before, after);
  const matchedBefore = new Set(pairs.map(([i]) => i));
  const matchedAfter = new Set(pairs.map(([, j]) => j));
  const timing = {duration, easing: "cubic-bezier(0.65, 0, 0.35, 1)"};

  // Shared glyphs glide from their old position
  for (const [i, j] of pairs) {
    const from = before[i]!.rect;
    const to = after[j]!.rect;
    const dx = (from.left - to.left) / scale;
    const dy = (from.top - to.top) / scale;
    const sx = to.width > 0 ? from.width / to.width : 1;
    const sy = to.height > 0 ? from.height / to.height : 1;
    after[j]!.el.animate(
      [{transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`}, {transform: "none"}],
      timing,
    );
  }

  // New glyphs fade in
  for (const [j, glyph] of after.entries()) {
    if (!matchedAfter.has(j)) {
      glyph.el.animate([{opacity: 0}, {offset: 0.4, opacity: 0}, {opacity: 1}], timing);
    }
  }

  // Removed glyphs fade out
  for (const [i, ghost] of ghosts.entries()) {
    if (matchedBefore.has(i) || !layer) {
      continue;
    }
    layer.append(ghost);
    ghost.animate([{opacity: 1}, {offset: 0.5, opacity: 0}, {opacity: 0}], timing).finished.then(
      () => ghost.remove(),
      () => ghost.remove(),
    );
  }
};

onMounted(() => {
  // Each step after the first takes one click
  // Slidev's API uses `null` for "no click information"
  // oxlint-disable-next-line unicorn/no-null
  const info = clicks?.calculateSince(at, steps.length - 1) ?? null;
  clicks?.register(id, info);

  let first = true;
  watch(
    () => clicks?.current,
    () => {
      // Without click information (e.g. when exporting), show the last step
      const step = info ? (clicks?.current ?? 0) - info.start + 1 : steps.length - 1;
      show(Math.min(Math.max(step, 0), steps.length - 1), !first).catch(() => undefined);
      first = false;
    },
    {immediate: true},
  );
});

onUnmounted(() => clicks?.unregister(id));
</script>

<template>
  <div ref="container" class="il-math-morph" :class="{'il-math-morph-display': display}">
    <!-- oxlint-disable-next-line vue/no-v-html -- KaTeX output of the slide's own LaTeX -->
    <div v-html="html[current]" />
    <div aria-hidden="true" class="il-math-morph-ghosts" />
  </div>
</template>
