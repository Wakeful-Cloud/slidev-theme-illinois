<!--
  Speakers / team / collaborators. Frontmatter `people`: list of
  `{affiliation, image, name, role, url}`; `columns` (default: up to 4 per row).
-->

<script setup lang="ts">
import {resolveAssetUrl} from "@slidev/client";
import {computed} from "vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import {safeUrl, useIllinois} from "#internal/theme.ts";

/**
 * A person
 */
interface Person {
  /**
   * Department or institution
   */
  affiliation?: string;

  /**
   * Photo URL (initials are shown without one)
   */
  image?: string;

  /**
   * Full name
   */
  name: string;

  /**
   * Role, e.g. "Advisor"
   */
  role?: string;

  /**
   * Link target of the name
   */
  url?: string;
}

const {frontmatter} = useIllinois();

const people = computed<Person[]>(() => {
  const value = frontmatter.value["people"];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map(item => (typeof item === "string" ? {name: item} : (item as Person)));
});

const columns = computed(() => {
  const value = Number(frontmatter.value["columns"]);
  return Number.isInteger(value) && value > 0
    ? value
    : Math.min(Math.max(people.value.length, 1), 4);
});

/**
 * Initials shown when a person has no photo
 * @param name Full name
 * @returns Up to two initials
 */
const initials = (name: string) =>
  name
    .split(/\s+/u)
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
</script>

<template>
  <LayoutRoot name="people">
    <header class="il-header">
      <Kicker />
      <slot />
    </header>
    <ul class="il-people-list" :style="{gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`}">
      <li v-for="(person, index) in people" :key="index">
        <div class="il-person-photo">
          <img v-if="person.image" :alt="person.name" :src="resolveAssetUrl(person.image)" />
          <span v-else class="il-person-initials">{{ initials(person.name) }}</span>
        </div>
        <component
          :is="safeUrl(person.url) ? 'a' : 'p'"
          class="il-person-name"
          :href="safeUrl(person.url)"
        >
          {{ person.name }}
        </component>
        <p v-if="person.role" class="il-person-role">{{ person.role }}</p>
        <p v-if="person.affiliation" class="il-person-affiliation">{{ person.affiliation }}</p>
      </li>
    </ul>
    <slot name="footer" />
  </LayoutRoot>
</template>
