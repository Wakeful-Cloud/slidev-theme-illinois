<!--
  Mirrored `cover` layout: text on the right, photo or pattern on the left. Takes the same options as `cover`.
-->

<script setup lang="ts">
import CoverLayout from "./cover.vue";
</script>

<template>
  <CoverLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </CoverLayout>
</template>
