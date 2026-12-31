<template>
  <div class="v-loading">
    <span class="v-loading-spinner" />
    <span>{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    text?: string
  }>(),
  {
    text: '正在加载...',
  },
)
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.v-loading {
  @include flex-center;
  gap: 10px;
  padding: 44px 16px;
  color: var(--text-muted);
}

.v-loading-spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(102, 192, 244, 0.25);
  border-top-color: var(--accent);
  animation: v-loading-spin 0.75s linear infinite;
}

@keyframes v-loading-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
