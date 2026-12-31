<template>
  <div class="v-empty">
    <slot>{{ text }}</slot>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    text?: string
  }>(),
  {
    text: '',
  },
)
</script>

<style lang="scss" scoped>
.v-empty {
  padding: 28px 16px;
  text-align: center;
  color: var(--text-muted);
}
</style>
