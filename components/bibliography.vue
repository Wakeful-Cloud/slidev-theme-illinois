<!--
  Formatted reference list. Used by the `references` layout, but works on any slide.

  - Lists entries cited anywhere in the deck by default (`all` also lists uncited entries)
  - `keys` restricts the list to specific entries
  - Uncited entries are only part of the build when `all` or `keys` is written in a slide (or in
    the frontmatter of a `references` slide); see `listedEntries` in `citations/engine.ts`
  - `from` / `to` (1-based, inclusive) split long lists across several slides
  - `columns` sets the number of columns; text shrinks automatically to fit (`fit: false` disables)
  - Entries that still do not fit are reported in the browser console
-->

<script setup lang="ts">
import {useSlideContext} from "@slidev/client";
import {computed, nextTick, onBeforeUnmount, onMounted, ref, watch} from "vue";
import {citations, entriesFor} from "#internal/citations.ts";

const {
  all = false,
  columns = 1,
  fit = true,
  from,
  keys,
  to,
} = defineProps<{
  /**
   * Also list entries that are never cited
   */
  all?: boolean;

  /**
   * Number of columns
   */
  columns?: number;

  /**
   * Shrink the text to fit the available space
   */
  fit?: boolean;

  /**
   * First entry to show (1-based)
   */
  from?: number;

  /**
   * Only list these cite keys (an array, or a string separated by commas, semicolons or spaces)
   */
  keys?: string[] | string;

  /**
   * Last entry to show (1-based, inclusive)
   */
  to?: number;
}>();

/**
 * Smallest scale the list may shrink to
 */
const MIN_SCALE = 0.55;

const {$page} = useSlideContext();

const error = computed(() => citations.value.error);
const numeric = computed(() => citations.value.numeric);

// Entries to show (optionally a slice for multi-slide bibliographies)
const list = computed(() => {
  const entries = entriesFor(keys, citations.value, all);
  const start = Math.max((from ?? 1) - 1, 0);
  return entries.slice(start, to ?? entries.length);
});

const root = ref<HTMLElement>();
const scale = ref(1);

/**
 * Warn about entries that are cut off (below the box, or in an overflowing column to the right)
 * @param el List element
 */
const warnIfCutOff = (el: HTMLElement) => {
  const box = el.getBoundingClientRect();
  const hidden = [...el.querySelectorAll<HTMLElement>("li[data-key]")]
    .filter(item => {
      const rect = item.getBoundingClientRect();
      return rect.bottom > box.bottom + 1 || rect.right > box.right + 1;
    })
    .map(item => item.dataset["key"]);

  if (hidden.length > 0) {
    // oxlint-disable-next-line no-console -- tells the author to split the list
    console.warn(
      `[slidev-theme-illinois] Slide ${$page.value}: ${hidden.length} reference(s) do not fit (${hidden.join(", ")}); split the list with \`from\` / \`to\` or use \`columns\``,
    );
  }
};

// Incremented by every fit; an older fit that is still running stops (mount, resize, font loading
// and prop changes can all start one)
let generation = 0;

/**
 * Shrink the text in small steps until the list fits its box, then report anything still cut off
 */
const fitToBox = async () => {
  generation += 1;
  const current = generation;

  scale.value = 1;
  await nextTick();

  const el = root.value;
  if (!el || current !== generation) {
    return;
  }

  if (fit) {
    while (scale.value > MIN_SCALE && el.scrollHeight > el.clientHeight + 1) {
      scale.value = Math.round((scale.value - 0.05) * 100) / 100;
      // oxlint-disable-next-line no-await-in-loop -- each step needs a re-render to measure
      await nextTick();
      if (current !== generation) {
        return;
      }
    }
  }

  warnIfCutOff(el);
};

// Re-fit when the box changes size (e.g. window or layout changes), not only on mount
let observer: ResizeObserver | undefined = undefined;
let lastHeight = 0;

/**
 * Re-fit, ignoring failures (event handlers cannot await)
 */
const refit = () => {
  fitToBox().catch(() => undefined);
};

onMounted(() => {
  refit();

  // Web fonts may still be loading on mount; the final fonts can wrap lines differently
  document.fonts.addEventListener("loadingdone", refit);

  if (root.value) {
    observer = new ResizeObserver(([entry]) => {
      const height = Math.round(entry?.contentRect.height ?? 0);
      if (height !== lastHeight) {
        lastHeight = height;
        refit();
      }
    });
    observer.observe(root.value);
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
  document.fonts.removeEventListener("loadingdone", refit);
});

watch([list, () => columns, () => fit], refit);
</script>

<template>
  <div
    ref="root"
    class="il-bibliography"
    :class="{'il-bibliography-numeric': numeric}"
    :style="{'--il-bib-columns': columns, '--il-bib-scale': scale}"
  >
    <p v-if="error" class="il-bibliography-error">{{ error }}</p>
    <p v-else-if="list.length === 0" class="il-bibliography-empty">No references cited yet.</p>
    <ol v-else>
      <li v-for="entry in list" :key="entry.key" :data-key="entry.key">
        <span v-if="numeric" class="il-bibliography-number">[{{ entry.n }}]</span>
        <!-- oxlint-disable-next-line vue/no-v-html -- formatted by citeproc from the user's bibliography -->
        <span v-html="entry.html" />
      </li>
    </ol>
  </div>
</template>
