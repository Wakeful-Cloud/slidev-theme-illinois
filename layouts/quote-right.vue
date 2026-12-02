<!--
  Mirrored `quote` layout: quote on the right. Takes the same options as `quote`.
-->

<script setup lang="ts">
import QuoteLayout from "./quote.vue";
</script>

<template>
  <QuoteLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </QuoteLayout>
</template>
