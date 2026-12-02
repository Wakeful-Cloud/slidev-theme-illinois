<!--
  Per-slide overlay: footer chrome (Illinois mark, footer text, sponsor logos, page number) and the
  per-slide reference list.
-->

<script setup lang="ts">
import {useSlideContext} from "@slidev/client";
import {computed, onBeforeUnmount, ref, watch} from "vue";
import BrandLogo from "#internal/brand-logo.vue";
import {citations, entriesFor} from "#internal/citations.ts";
import {
  appendixStart,
  type MarkKind,
  markUrl,
  mediaShare,
  normalizeBrands,
  SPLIT_SIDES,
  useIllinois,
} from "#internal/theme.ts";

const {$nav} = useSlideContext();
const {chrome, classes, config, darkBackground, frontmatter, layout, markVariant, page} =
  useIllinois();

const numeric = computed(() => citations.value.numeric);
const showFooter = computed(() => chrome.value !== "none");
const showFooterText = computed(() => chrome.value === "full");

// Illinois mark in the footer (`footerMark`: `block-i` | `none` | `wordmark`)
const footerMark = computed<MarkKind | undefined>(() => {
  const value = frontmatter.value["footerMark"] ?? config.value.footerMark;
  return value === "block-i" || value === "wordmark" ? value : undefined;
});

// Sponsor logos in the footer (`footerSponsors`)
const footerSponsors = computed(() => {
  const value = frontmatter.value["footerSponsors"] ?? config.value.footerSponsors;
  return value === true ? normalizeBrands(config.value.sponsors) : [];
});

const footerText = computed(() => {
  const value = frontmatter.value["footer"] ?? config.value.footer;
  return typeof value === "string" ? value : undefined;
});

// Route number of the first `appendix` slide (slides after it are numbered A1, A2, ...)
const appendixAt = computed(() => appendixStart($nav.value.slides));

const pageLabel = computed(() => {
  const start = appendixAt.value;
  return start !== undefined && page.value > start ? `A${page.value - start}` : String(page.value);
});

// References cited on this slide (unless disabled, or this is the references slide itself)
const references = computed(() => {
  const override = frontmatter.value["citationFooter"];
  const enabled = typeof override === "boolean" ? override : config.value.citationFooter;
  const keys = citations.value.slides[page.value];

  if (!enabled || layout.value === "references" || !keys?.length) {
    return [];
  }
  return entriesFor(keys, citations.value);
});

// On split layouts with edge-to-edge media, keep the chrome within the content column
const chromeStyle = computed<Record<string, string>>(() => {
  const side = SPLIT_SIDES[layout.value];
  if (side === undefined || frontmatter.value["frame"] === "inset") {
    return {};
  }

  const inner = `calc(${(mediaShare(frontmatter.value) * 100).toFixed(3)}% + var(--il-gap))`;

  return side === "right" ? {"--il-chrome-right": inner} : {"--il-chrome-left": inner};
});

// Reserve space at the bottom of the slide for the reference list: the measured height is exposed
// as `--il-refs-height` on the slide page, which layouts add to their bottom padding
const refsEl = ref<HTMLElement>();
let observer: ResizeObserver | undefined = undefined;

watch(refsEl, (el, previous) => {
  observer?.disconnect();

  if (previous && !el) {
    previous.closest<HTMLElement>(".slidev-page")?.style.removeProperty("--il-refs-height");
  }
  if (!el) {
    return;
  }

  observer = new ResizeObserver(entries => {
    for (const entry of entries) {
      const height = entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height;
      el.closest<HTMLElement>(".slidev-page")?.style.setProperty(
        "--il-refs-height",
        `${Math.ceil(height)}px`,
      );
    }
  });
  observer.observe(el);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div
    v-if="showFooter || references.length"
    class="il-chrome"
    :class="classes"
    :style="chromeStyle"
  >
    <div v-if="references.length" ref="refsEl" class="il-slide-refs">
      <ol>
        <li v-for="entry in references" :key="entry.key">
          <span v-if="numeric" class="il-slide-refs-number">[{{ entry.n }}]</span>
          <!-- oxlint-disable-next-line vue/no-v-html -- formatted by citeproc from the user's bibliography -->
          <span v-html="entry.html" />
        </li>
      </ol>
    </div>

    <div v-if="showFooter" class="il-footer">
      <div class="il-footer-start">
        <img
          v-if="showFooterText && footerMark"
          alt="University of Illinois Urbana-Champaign"
          class="il-footer-logo"
          :class="`il-mark-${footerMark}`"
          :src="markUrl(footerMark, markVariant)"
        />
        <span v-if="showFooterText && footerText" class="il-footer-text">{{ footerText }}</span>
      </div>
      <div class="il-footer-end">
        <div v-if="showFooterText && footerSponsors.length" class="il-footer-sponsors">
          <BrandLogo
            v-for="(brand, index) in footerSponsors"
            :key="index"
            :brand="brand"
            :dark="darkBackground"
          />
        </div>
        <span class="il-footer-page">{{ pageLabel }}</span>
      </div>
    </div>
  </div>
</template>
