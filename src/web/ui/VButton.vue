<template>
  <ExternalLink v-if="href" :href="href" :class="classes">
    <slot />
  </ExternalLink>
  <button v-else :type="type" :class="classes" :disabled="disabled">
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ExternalLink from './ExternalLink.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'primary' | 'ghost' | 'danger'
    size?: 'md' | 'sm'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    href?: string
  }>(),
  {
    variant: 'default',
    size: 'md',
    type: 'button',
    disabled: false,
    href: undefined,
  },
)

const classes = computed(() => ['v-button', `is-${props.variant}`, `is-${props.size}`])
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.v-button {
  @include flex-center(true);
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-control);
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  transition:
    background 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    transform 0.12s ease;

  &:hover:not(:disabled) {
    background: var(--surface-control-hover);
    border-color: var(--border-strong);
    text-decoration: none;
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &.is-primary {
    background: #339ce6;
    border-color: var(--accent);
    color: #ffffff;
    font-weight: 600;

    &:hover:not(:disabled) {
      background: #49aef0;
      border-color: #8fd2f8;
    }
  }

  &.is-sm {
    height: 28px;
    padding: 0 12px;
    font-size: 12px;
  }

  &.is-ghost {
    border-color: var(--border-control);
    color: var(--text-muted);

    &:hover:not(:disabled) {
      color: #ffffff;
    }
  }

  &.is-danger {
    border-color: rgba(248, 113, 113, 0.28);
    background: rgba(248, 113, 113, 0.08);
    color: var(--danger);

    &:hover:not(:disabled) {
      border-color: rgba(248, 113, 113, 0.5);
      background: var(--danger-soft);
      color: #fecaca;
    }
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}
</style>
