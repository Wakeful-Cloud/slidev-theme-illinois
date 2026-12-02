<!--
  Small uppercase label above a slide title, from the `kicker` frontmatter field.
-->

<script setup lang="ts">
import {useIllinois} from "./theme.ts";

const {kicker} = useIllinois();
</script>

<template>
  <p v-if="kicker" class="il-kicker">{{ kicker }}</p>
</template>
