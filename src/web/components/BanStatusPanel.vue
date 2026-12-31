<template>
  <div class="ban-status-panel">
    <div class="ban-status-grid">
      <div v-for="item in items" :key="item.key" class="status-tile" :class="item.state.cls">
        <span class="status-tile-label">{{ item.label }}</span>
        <VTag :tone="item.state.cls" :text="item.state.text" />
      </div>
    </div>
    <div v-if="bans.status === 'ok' && bans.daysSinceLastBan > 0" class="ban-status-note tabular">
      距上次封禁 {{ bans.daysSinceLastBan.toLocaleString('en-US') }} 天
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { BansInfo } from '../../shared/types'
import { VTag, type TagTone } from '../ui'

const props = defineProps<{
  bans: BansInfo
}>()

interface BanState {
  text: string
  cls: TagTone
}

const GOOD_STATE: BanState = { text: '状态良好', cls: 'good' }
const MUTED_STATE: BanState = { text: '—', cls: 'muted' }

function resolveEconomyBan(economyBan: string): BanState {
  const economy = economyBan.toLowerCase()
  if (economy === 'none') {
    return GOOD_STATE
  }
  if (economy === 'probation') {
    return { text: '观察期', cls: 'warn' }
  }
  if (economy === 'banned') {
    return { text: '已封禁', cls: 'bad' }
  }
  return { text: economyBan, cls: 'warn' }
}

const items = computed<Array<{ key: string; label: string; state: BanState }>>(() => {
  const { bans } = props
  const whenOk = (resolve: () => BanState): BanState =>
    bans.status === 'ok' ? resolve() : MUTED_STATE
  return [
    {
      key: 'game',
      label: '游戏封禁',
      state: whenOk(() =>
        bans.numberOfGameBans > 0
          ? { text: `${bans.numberOfGameBans} 次游戏封禁`, cls: 'bad' }
          : GOOD_STATE,
      ),
    },
    {
      key: 'vac',
      label: 'VAC 封禁',
      state: whenOk(() =>
        bans.vacBanned || bans.numberOfVacBans > 0
          ? { text: `${bans.numberOfVacBans} 次 VAC 封禁`, cls: 'bad' }
          : GOOD_STATE,
      ),
    },
    {
      key: 'community',
      label: '社区封禁',
      state: whenOk(() => (bans.communityBanned ? { text: '已封禁', cls: 'bad' } : GOOD_STATE)),
    },
    {
      key: 'trade',
      label: '交易封禁',
      state: whenOk(() => resolveEconomyBan(bans.economyBan)),
    },
  ]
})
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.ban-status-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-self: stretch;
  gap: 6px;
  width: 196px;
  flex-shrink: 0;
}

.ban-status-grid {
  flex: 1;
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  gap: 6px;
}

.ban-status-note {
  font-size: 11px;
  color: var(--danger);
  line-height: 1.2;
  text-align: right;
  padding-right: 2px;
}

.status-tile {
  @include surface-panel;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 44px;
  padding: 0 12px;

  &.bad {
    background: rgba(127, 29, 29, 0.22);
  }
}

.status-tile-label {
  font-size: 12.5px;
  font-weight: 500;
  color: #c6d4df;
  white-space: nowrap;
}

@media (max-width: 1120px) {
  .ban-status-panel {
    align-self: auto;
    width: 100%;
    padding-top: 12px;
    border-top: 1px solid var(--divider);
  }

  .status-tile {
    min-height: 36px;
  }

  .ban-status-grid {
    flex: none;
    grid-template-rows: none;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 8px;
  }

  .ban-status-note {
    text-align: left;
  }
}

@media (max-width: 640px) {
  .ban-status-grid {
    grid-template-columns: 1fr;
  }
}
</style>
