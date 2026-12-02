<!--
  Mirrored `end` layout: text on the right, QR code and pattern on the left. Takes the same options as `end`.
-->

<script setup lang="ts">
import EndLayout from "./end.vue";
</script>

<template>
  <EndLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </EndLayout>
</template>
