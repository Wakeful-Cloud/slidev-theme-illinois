<!--
  Mirrored `statement` layout: text on the right. Takes the same options as `statement`.
-->

<script setup lang="ts">
import StatementLayout from "./statement.vue";
</script>

<template>
  <StatementLayout mirrored>
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope ?? {}" />
    </template>
  </StatementLayout>
</template>
