<!--
  Mirrored `section` layout: text on the right, pattern on the left. Takes the same options as `section`.
-->

<script setup lang="ts">
import SectionLayout from "./section.vue";
</script>

<template>
  <SectionLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </SectionLayout>
</template>
