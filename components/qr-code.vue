<!--
  QR code for a URL or text, always dark-on-light so phones can scan it in dark mode too.
  `size` sets the rendered size (CSS length, default 9rem).
-->

<script setup lang="ts">
import {encode} from "uqr";
import {computed} from "vue";

const {size = "9rem", value} = defineProps<{
  /**
   * Rendered size (CSS length)
   */
  size?: string;

  /**
   * URL or text to encode
   */
  value: string;
}>();

// One SVG path with a 1x1 square per dark module
const qr = computed(() => {
  const {data, size: modules} = encode(value, {border: 2, ecc: "M"});

  let path = "";
  for (const [y, row] of data.entries()) {
    for (const [x, on] of row.entries()) {
      if (on) {
        path += `M${x} ${y}h1v1h-1z`;
      }
    }
  }

  return {modules, path};
});
</script>

<template>
  <svg
    :aria-label="`QR code: ${value}`"
    class="il-qr"
    role="img"
    shape-rendering="crispEdges"
    :style="{height: size, width: size}"
    :viewBox="`0 0 ${qr.modules} ${qr.modules}`"
  >
    <rect fill="#fff" :height="qr.modules" :width="qr.modules" />
    <path :d="qr.path" fill="#13294b" />
  </svg>
</template>
