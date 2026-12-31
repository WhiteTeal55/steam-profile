<template>
  <component :is="tag" class="v-card">
    <h2 v-if="title || $slots.title || subtitle || $slots['header-extra']" class="v-card-title">
      <span>
        <slot name="title">{{ title }}</slot>
      </span>
      <span v-if="subtitle || $slots['header-extra']" class="v-card-subtitle">
        <slot name="header-extra">{{ subtitle }}</slot>
      </span>
    </h2>
    <slot />
  </component>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    tag?: 'section' | 'div'
    title?: string
    subtitle?: string
  }>(),
  {
    tag: 'section',
    title: undefined,
    subtitle: undefined,
  },
)
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.v-card {
  position: relative;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px 18px;
  box-shadow: var(--highlight), var(--shadow);
}

:global(.has-steam-bg) .v-card {
  background: var(--bg-card-glass);
  backdrop-filter: blur(12px) saturate(1.2);
}

.v-card-title {
  @include section-title;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 10px;
}

.v-card-subtitle {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-dim);
}
</style>
