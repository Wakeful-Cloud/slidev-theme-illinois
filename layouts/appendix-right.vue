<!--
  Mirrored `appendix` layout: text on the right. Takes the same options as `appendix`.
-->

<script setup lang="ts">
import AppendixLayout from "./appendix.vue";
</script>

<template>
  <AppendixLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </AppendixLayout>
</template>
