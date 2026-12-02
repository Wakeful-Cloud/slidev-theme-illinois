<!--
  Framed image. `corner`: `all` (default, every corner rounded) | `none` | `bl` | `br` | `tl` | `tr`
  (one large rounded corner, like the Illinois "Block I" photo frame); `fit`: `contain` | `cover` (default);
  `aspect` (e.g. `4/3`), `height`, `caption`.
-->

<script setup lang="ts">
import {resolveAssetUrl} from "@slidev/client";
import {computed} from "vue";

const {
  alt = "",
  aspect,
  caption,
  corner = "all",
  fit = "cover",
  height,
  src,
} = defineProps<{
  /**
   * Alternative text
   */
  alt?: string;

  /**
   * Aspect ratio, e.g. `4/3`
   */
  aspect?: string;

  /**
   * Caption below the image
   */
  caption?: string;

  /**
   * Rounded corner(s): `all`, `none` or a single corner
   */
  corner?: "all" | "bl" | "br" | "none" | "tl" | "tr";

  /**
   * How the image fills the frame
   */
  fit?: "contain" | "cover";

  /**
   * Frame height (CSS length)
   */
  height?: string;

  /**
   * Image URL (paths starting with `/` are served from `public/`)
   */
  src: string;
}>();

const style = computed(() => ({
  ...(aspect ? {aspectRatio: aspect} : {}),
  ...(height ? {height} : {}),
}));
</script>

<template>
  <figure class="il-frame-figure">
    <div class="il-frame" :class="`il-frame-${corner}`" :style="style">
      <img :alt="alt" :class="`il-fit-${fit}`" :src="resolveAssetUrl(src)" />
    </div>
    <figcaption v-if="caption || $slots['default']">
      <slot>{{ caption }}</slot>
    </figcaption>
  </figure>
</template>
