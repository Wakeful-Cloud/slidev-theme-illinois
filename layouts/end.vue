<!--
  Closing slide: thanks / questions / contact. `end-right` mirrors it
  (QR code and pattern on the left). Frontmatter: `mark` (see cover), `pattern` (see cover), `qr` (URL to
  encode), `qrLabel`, `sponsors` (overrides `themeConfig.sponsors`), `sponsorsLabel` (default
  "Supported by").
-->

<script setup lang="ts">
import {computed} from "vue";
import QrCode from "#components/qr-code.vue";
import BrandLogo from "#internal/brand-logo.vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import Pattern from "#internal/pattern.vue";
import {
  type BrandRef,
  markFromFrontmatter,
  markUrl,
  normalizeBrands,
  useIllinois,
} from "#internal/theme.ts";

const {mirrored = false} = defineProps<{
  /**
   * Mirror the layout horizontally (set by the `-right` variant)
   */
  mirrored?: boolean;
}>();

const {config, darkBackground, frontmatter, markVariant} = useIllinois();

const mark = computed(() => markFromFrontmatter(frontmatter.value["mark"], "wordmark"));
// QR code target (YAML may parse a bare number)
const qr = computed(() => {
  const value = frontmatter.value["qr"];
  return typeof value === "string" || typeof value === "number" ? String(value) : undefined;
});
const sponsorsLabel = computed(() => String(frontmatter.value["sponsorsLabel"] ?? "Supported by"));

// QR label defaults to the URL without protocol and trailing slash
const qrLabel = computed(() => {
  const value = frontmatter.value["qrLabel"];
  if (typeof value === "string") {
    return value;
  }
  return qr.value?.replace(/^https?:\/\//u, "").replace(/\/$/u, "");
});

const sponsors = computed(() => {
  const value = frontmatter.value["sponsors"] as (BrandRef | string)[] | undefined;
  return normalizeBrands(value ?? config.value.sponsors);
});
</script>

<template>
  <LayoutRoot :class="{'il-mirrored': mirrored}" name="end">
    <Pattern />

    <div class="il-end-main">
      <div class="il-end-content">
        <Kicker />
        <slot />
      </div>
      <figure v-if="qr" class="il-end-qr">
        <QrCode :value="qr" />
        <figcaption>{{ qrLabel }}</figcaption>
      </figure>
    </div>

    <footer class="il-end-footer">
      <img
        v-if="mark"
        alt="University of Illinois Urbana-Champaign"
        class="il-lockup-mark"
        :class="`il-mark-${mark}`"
        :src="markUrl(mark, markVariant)"
      />
      <div v-if="sponsors.length" class="il-end-sponsors">
        <span class="il-end-sponsors-label">{{ sponsorsLabel }}</span>
        <div class="il-logo-row">
          <span v-for="(brand, index) in sponsors" :key="index" class="il-sponsor">
            <BrandLogo :brand="brand" :dark="darkBackground" />
            <span v-if="brand.note" class="il-sponsor-note">{{ brand.note }}</span>
          </span>
        </div>
      </div>
    </footer>
  </LayoutRoot>
</template>
