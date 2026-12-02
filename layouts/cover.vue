<!--
  Title slide. `cover-right` mirrors it (text on the right, photo or pattern on the left).

  Content: `# Title` and an optional subtitle paragraph.
  Frontmatter (usually in the headmatter):
  - `authors`: list of names or `{affiliation, email, name, url}`
  - `date`, `event`: shown under the authors
  - `image`: adds a photo panel on the right
  - `mark`: Illinois mark, `block-i` | `formal` | `none` | `vertical` | `wordmark` (default)
  - `pattern`: `dots` | `grid` | `lines` | `none` (default from the look or `themeConfig.pattern`)
  - `surface`: `auto` | `blue` | `orange` | `tint` (default from the look's `titleSurface`), or
    set `background` for a photo
  Unit and affiliation branding come from `themeConfig.unit` and `themeConfig.affiliations`. A unit
  `logo` (an official unit wordmark, which includes the Block I) replaces the Illinois mark; a unit
  given as text is shown apart from the mark, since the brand guidelines forbid pairing the mark
  with a unit name so that it looks like a wordmark.
-->

<script setup lang="ts">
import {resolveAssetUrl} from "@slidev/client";
import {computed} from "vue";
import BrandLogo from "#internal/brand-logo.vue";
import Kicker from "#internal/kicker.vue";
import LayoutRoot from "#internal/layout-root.vue";
import Pattern from "#internal/pattern.vue";
import {
  markFromFrontmatter,
  markUrl,
  normalizeBrand,
  normalizeBrands,
  safeUrl,
  useIllinois,
} from "#internal/theme.ts";

/**
 * A presenter
 */
interface Author {
  /**
   * Department or institution
   */
  affiliation?: string;

  /**
   * Email address
   */
  email?: string;

  /**
   * Full name
   */
  name: string;

  /**
   * Link target of the name
   */
  url?: string;
}

const {mirrored = false} = defineProps<{
  /**
   * Mirror the layout horizontally (set by the `-right` variant)
   */
  mirrored?: boolean;
}>();

const {config, darkBackground, frontmatter, markVariant} = useIllinois();

const affiliations = computed(() => normalizeBrands(config.value.affiliations));
const event = computed(() => frontmatter.value["event"] as string | undefined);
const mark = computed(() => markFromFrontmatter(frontmatter.value["mark"], "wordmark"));
const unit = computed(() => normalizeBrand(config.value.unit));

// `authors` (or Slidev's `author`) as a list of author objects
const authors = computed<Author[]>(() => {
  const value = frontmatter.value["authors"] ?? frontmatter.value["author"];
  if (value === undefined) {
    return [];
  }

  const list: unknown[] = Array.isArray(value) ? value : [value];
  return list.map(item => (typeof item === "string" ? {name: item} : (item as Author)));
});

// YAML parses unquoted dates into Date objects
const date = computed(() => {
  const value = frontmatter.value["date"];
  if (value instanceof Date) {
    return value.toLocaleDateString(undefined, {dateStyle: "long", timeZone: "UTC"});
  }
  return typeof value === "string" ? value : undefined;
});

const image = computed(() => {
  const value = frontmatter.value["image"];
  return typeof value === "string" ? resolveAssetUrl(value) : undefined;
});
</script>

<template>
  <LayoutRoot :class="{'il-cover-has-image': image, 'il-mirrored': mirrored}" name="cover">
    <Pattern v-if="!image" />

    <div class="il-cover-content">
      <!-- Official unit wordmark, or the Illinois mark (and the unit name, kept apart from it) -->
      <header v-if="mark || unit" class="il-lockup">
        <BrandLogo
          v-if="unit?.logo"
          :brand="unit"
          class="il-lockup-unit-logo"
          :dark="darkBackground"
        />
        <template v-else>
          <img
            v-if="mark"
            alt="University of Illinois Urbana-Champaign"
            class="il-lockup-mark"
            :class="`il-mark-${mark}`"
            :src="markUrl(mark, markVariant)"
          />
          <span v-if="unit?.name" class="il-lockup-unit">{{ unit.name }}</span>
        </template>
      </header>

      <!-- Title and subtitle -->
      <div class="il-cover-main">
        <Kicker />
        <slot />
      </div>

      <!-- Authors, event and affiliation logos -->
      <footer class="il-cover-meta">
        <ul v-if="authors.length" class="il-cover-authors">
          <li v-for="(author, index) in authors" :key="index">
            <component
              :is="safeUrl(author.url) ? 'a' : 'span'"
              class="il-cover-author"
              :href="safeUrl(author.url)"
            >
              {{ author.name }}
            </component>
            <span v-if="author.affiliation" class="il-cover-affiliation">
              {{ author.affiliation }}
            </span>
            <span v-if="author.email" class="il-cover-email">{{ author.email }}</span>
          </li>
        </ul>
        <p v-if="event || date" class="il-cover-event">
          <span v-if="event">{{ event }}</span>
          <span v-if="event && date" aria-hidden="true" class="il-dot">&middot;</span>
          <span v-if="date">{{ date }}</span>
        </p>
        <div v-if="affiliations.length" class="il-logo-row">
          <BrandLogo
            v-for="(brand, index) in affiliations"
            :key="index"
            :brand="brand"
            :dark="darkBackground"
          />
        </div>
      </footer>
    </div>

    <div
      v-if="image"
      class="il-cover-media"
      :style="{backgroundImage: `url(&quot;${image}&quot;)`}"
    />
  </LayoutRoot>
</template>
