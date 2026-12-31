<template>
  <span class="v-tag" :class="tone">
    <span class="v-tag-dot" />
    {{ text }}
  </span>
</template>

<script setup lang="ts">
export type TagTone = 'good' | 'warn' | 'bad' | 'muted'

defineProps<{
  tone: TagTone
  text: string
}>()
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.v-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;

  &.good {
    background: var(--good-soft);
    color: var(--good);
    --tag-dot: var(--good);
  }

  &.warn {
    background: var(--warn-soft);
    color: var(--warn);
    --tag-dot: var(--warn);
  }

  &.bad {
    background: var(--danger-soft);
    color: var(--danger);
    --tag-dot: var(--danger);
  }

  &.muted {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-dim);
    --tag-dot: var(--text-dim);
  }
}

.v-tag-dot {
  @include circle-dot(6px);
  background: var(--tag-dot);
}
</style>
