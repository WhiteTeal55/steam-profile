<template>
  <table class="kv-table">
    <tbody>
      <tr v-for="row in rows" :key="row.key" class="kv-row">
        <th>{{ row.label }}</th>
        <td>
          <slot name="value" :row="row">
            <span class="kv-value">{{ row.value }}</span>
          </slot>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
export interface KeyValueRow {
  key: string
  label: string
  value: string
  href?: string
}

defineProps<{
  rows: KeyValueRow[]
}>()
</script>

<style lang="scss" scoped>
.kv-table {
  width: 100%;
  border-collapse: collapse;

  tr + tr td,
  tr + tr th {
    border-top: 1px solid var(--divider-soft);
  }

  tbody tr {
    transition: background-color 0.12s ease;

    &:hover {
      background: var(--bg-hover);
    }
  }

  th {
    text-align: left;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-muted);
    padding: 5px 8px 5px 4px;
    width: 92px;
    vertical-align: middle;
    white-space: nowrap;
  }

  td {
    padding: 5px 4px 5px 0;
    vertical-align: middle;
    word-break: break-all;
  }
}

.kv-value {
  color: var(--text);
}
</style>
