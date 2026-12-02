<!--
  Title + body. The workhorse layout.
-->

<script setup lang="ts">
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
</script>

<template>
  <LayoutRoot name="default">
    <Kicker />
    <slot />
  </LayoutRoot>
</template>
