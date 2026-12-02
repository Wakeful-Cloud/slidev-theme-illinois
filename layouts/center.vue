<!--
  Content centered on the slide (both axes).
-->

<script setup lang="ts">
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
</script>

<template>
  <LayoutRoot name="center">
    <div class="il-center-body">
      <Kicker />
      <slot />
    </div>
  </LayoutRoot>
</template>
