<template>
  <div class="stat-tile">
    <div class="stat-label">{{ label }}</div>
    <div class="stat-row">
      <div class="stat-value ellipsis">
        {{ value }}
        <span v-if="unit" class="stat-unit">{{ unit }}</span>
      </div>
      <div v-if="sub" class="stat-sub">{{ sub }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string | number
    unit?: string
    sub?: string
  }>(),
  {
    unit: undefined,
    sub: undefined,
  },
)
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.stat-tile {
  @include surface-panel;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px 11px;
  min-width: 0;
}

.stat-label {
  font-size: 11px;
  color: var(--text-dim);
  margin-bottom: 2px;
}

.stat-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  min-height: 22px;
}

.stat-value {
  min-width: 0;
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.stat-unit {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
  margin-left: 2px;
}

.stat-sub {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--accent);
  white-space: nowrap;
}
</style>
