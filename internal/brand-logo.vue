<!--
  A user-supplied logo (unit, affiliation, sponsor). Uses `logoDark` on dark backgrounds when
  provided; otherwise places the logo on a light plate so light-background artwork stays legible.
  Falls back to the name as text when there is no logo.
-->

<script setup lang="ts">
import {resolveAssetUrl} from "@slidev/client";
import {computed} from "vue";
import {type BrandRef, safeUrl} from "./theme.ts";

const {brand, dark} = defineProps<{
  /**
   * Logo to show
   */
  brand: BrandRef;

  /**
   * Whether the slide background is dark
   */
  dark: boolean;
}>();

// Logo URL for the current background
const src = computed(() => {
  const url = dark ? (brand.logoDark ?? brand.logo) : brand.logo;
  return url === undefined ? undefined : resolveAssetUrl(url);
});

const href = computed(() => safeUrl(brand.url));

// Light-background artwork on a dark slide gets a white plate
const plated = computed(() => dark && brand.logoDark === undefined && brand.logo !== undefined);
</script>

<template>
  <component
    :is="href ? 'a' : 'span'"
    class="il-brand"
    :class="{'il-brand-plate': plated, 'il-brand-text': !src}"
    :href="href"
    :rel="href ? 'noopener' : undefined"
    :target="href ? '_blank' : undefined"
  >
    <img v-if="src" :alt="brand.name ?? ''" :src="src" />
    <span v-else>{{ brand.name }}</span>
  </component>
</template>
