<!--
  Mirrored `fact` layout: content on the right. Takes the same options as `fact`.
-->

<script setup lang="ts">
import FactLayout from "./fact.vue";
</script>

<template>
  <FactLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </FactLayout>
</template>
