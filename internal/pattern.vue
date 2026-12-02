<!--
  Decorative background pattern of cover, section and end slides (`pattern` option: `dots` |
  `grid` | `lines` | `none`). It sits on the right of the slide, or on the left in mirrored
  (`-right`) layouts.
-->

<script setup lang="ts">
import {useIllinois} from "./theme.ts";

const {pattern} = useIllinois();
</script>

<template>
  <div
    v-if="pattern !== 'none'"
    aria-hidden="true"
    class="il-pattern"
    :class="`il-pattern-${pattern}`"
  />
</template>
