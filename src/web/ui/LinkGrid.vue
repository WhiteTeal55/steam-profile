<template>
  <div class="link-grid-section">
    <div v-if="title" class="section-eyebrow">{{ title }}</div>
    <div class="links-grid" :style="{ '--cols': columns }">
      <ExternalLink v-for="link in links" :key="link.label" :href="link.url" class="link-chip">
        <span>{{ link.label }}</span>
        <span class="link-arrow">↗</span>
      </ExternalLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SteamLink } from '../../shared/types'
import ExternalLink from './ExternalLink.vue'

withDefaults(
  defineProps<{
    links: SteamLink[]
    title?: string
    columns?: number
  }>(),
  {
    title: undefined,
    columns: 3,
  },
)
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.link-grid-section {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--divider);
}

.section-eyebrow {
  @include section-title;
  margin: 0;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));
  gap: 6px;
  margin-top: 10px;
}

.link-chip {
  @include surface-panel;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 10px;
  color: #d8e6f5;
  font-size: 12.5px;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    transform 0.12s ease;

  &:hover {
    background: var(--accent-soft);
    border-color: var(--accent-border);
    color: #ffffff;
    transform: translateY(-1px);
    text-decoration: none;

    .link-arrow {
      color: var(--accent);
      transform: translate(1px, -1px);
    }
  }
}

.link-arrow {
  font-size: 11px;
  color: var(--text-dim);
  transition:
    color 0.15s ease,
    transform 0.15s ease;
}

@media (max-width: 640px) {
  .links-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
