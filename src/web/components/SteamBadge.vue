<template>
  <ExternalLink :href="href" class="steam-badge">
    <div class="steam-badge-inner">
      <div class="steam-badge-icon">
        <img v-if="!imgError" :src="iconUrl" :alt="title" @error="imgError = true" />
        <span v-else class="steam-badge-fallback tabular">{{ fallback }}</span>
      </div>
      <div class="steam-badge-body">
        <div class="name-row">
          <span class="name">{{ title }}</span>
          <span v-if="xp !== null && xp !== undefined" class="xp-tag tabular">
            {{ xp.toLocaleString('en-US') }} XP
          </span>
        </div>
        <div class="desc">{{ description }}</div>
      </div>
    </div>
  </ExternalLink>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ExternalLink } from '../ui'

const props = withDefaults(
  defineProps<{
    href: string
    iconUrl: string
    title: string
    description: string
    fallback: string
    xp?: number | null
  }>(),
  {
    xp: null,
  },
)

const imgError = ref(false)

watch(
  () => props.iconUrl,
  () => {
    imgError.value = false
  },
)
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.steam-badge {
  @include surface-panel;
  display: block;
  min-width: 0;
  min-height: 44px;
  color: var(--text);
  text-decoration: none;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    transform 0.14s ease;

  &:hover {
    background-color: rgba(0, 0, 0, 0.48);
    border-color: var(--accent-border);
    transform: translateX(-2px);
    text-decoration: none;
  }
}

.steam-badge-inner {
  position: relative;
  min-height: 42px;
  padding: 5px 11px 5px 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.steam-badge-icon {
  @include flex-center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;

  img {
    width: 32px;
    height: 32px;
    object-fit: contain;
    display: block;
    filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.42));
  }
}

.steam-badge-fallback {
  @include flex-center;
  width: 30px;
  height: 30px;
  border-radius: 5px;
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  font-size: 10px;
  font-weight: 600;
  color: var(--text-muted);
}

.steam-badge-body {
  min-width: 0;
  flex: 1;
  font-size: 12px;
  line-height: 1.28;

  .name-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 2px 8px;
  }

  .name {
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 600;
  }

  .xp-tag {
    color: var(--accent);
    font-size: 11px;
    font-weight: 500;
  }

  .desc {
    color: #a6b7ca;
    font-size: 11px;
    margin-top: 1px;
  }
}
</style>
