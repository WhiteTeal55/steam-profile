<template>
  <div class="v-alert" :class="tone">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  tone: 'error' | 'warn'
}>()
</script>

<style lang="scss" scoped>
.v-alert {
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  font-size: 13px;
  backdrop-filter: blur(10px);

  &.error {
    margin-bottom: 16px;
    border-color: rgba(248, 113, 113, 0.45);
    background: rgba(127, 29, 29, 0.42);
    color: #fecaca;
  }

  &.warn {
    border-color: rgba(250, 204, 21, 0.35);
    background: rgba(113, 63, 18, 0.38);
    color: #fef08a;
  }
}
</style>
