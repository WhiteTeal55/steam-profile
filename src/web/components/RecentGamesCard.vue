<template>
  <VCard title="最近游玩" :subtitle="games.status === 'ok' ? '近两周最多显示 10 款' : undefined">
    <VEmpty
      v-if="games.status !== 'ok'"
      :text="
        games.status === 'private'
          ? '该账号的游戏详情为私密，无法获取近期游玩记录。'
          : games.errorMessage || '游戏数据暂不可用。'
      "
    />

    <template v-else>
      <div class="stats-grid tabular">
        <StatTile label="近两周游玩" :value="games.recentCount.toLocaleString('en-US')" unit="款" />
        <StatTile label="近两周时长" :value="formatPlaytime(games.recentMinutes)" />
        <StatTile
          label="近两周最久"
          :value="games.topRecentGame?.name ?? '—'"
          :sub="
            games.topRecentGame ? formatPlaytime(games.topRecentGame.playtime2WeeksMinutes) : '—'
          "
        />
      </div>

      <VEmpty v-if="games.games.length === 0" text="近两周没有游玩记录。" />

      <div v-else class="table-scroll">
        <table class="games-table">
          <thead>
            <tr>
              <th>#</th>
              <th>游戏</th>
              <th class="num">总时长</th>
              <th class="num">近两周</th>
            </tr>
          </thead>
          <tbody class="tabular">
            <tr v-for="(game, index) in games.games" :key="game.appId">
              <td class="rank">{{ index + 1 }}</td>
              <td>
                <div class="game-cell">
                  <GameCover
                    :app-id="game.appId"
                    :alt="game.name"
                    :header-url="game.headerUrl"
                    :icon-url="game.iconUrl"
                  />
                  <div class="game-info">
                    <ExternalLink :href="game.storeUrl" class="game-title ellipsis">
                      {{ game.name }}
                    </ExternalLink>
                    <span class="game-appid mono">AppID {{ game.appId }}</span>
                  </div>
                </div>
              </td>
              <td class="num hours-muted">{{ formatPlaytime(game.playtimeForeverMinutes) }}</td>
              <td class="num">
                <span v-if="game.playtime2WeeksMinutes > 0" class="recent-hours">
                  {{ formatPlaytime(game.playtime2WeeksMinutes) }}
                </span>
                <span v-else class="hours-empty">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </VCard>
</template>

<script setup lang="ts">
import type { GamesSummary } from '../../shared/types'
import { formatPlaytime } from '../utils/formatters'
import { ExternalLink, StatTile, VCard, VEmpty } from '../ui'
import GameCover from './GameCover.vue'

defineProps<{
  games: GamesSummary
}>()
</script>

<style lang="scss" scoped>
.stats-grid {
  display: grid;
  grid-template-columns: minmax(86px, 0.75fr) minmax(150px, 1.35fr) minmax(0, 1.9fr);
  gap: 8px;
  margin-bottom: 10px;
}

.table-scroll {
  overflow-x: auto;
}

.games-table {
  width: 100%;
  border-collapse: collapse;

  thead th {
    text-align: left;
    padding: 8px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--text-dim);
    border-bottom: 1px solid var(--border-control);
    white-space: nowrap;
    user-select: none;

    &.num {
      text-align: right;
    }
  }

  tbody tr {
    border-bottom: 1px solid var(--divider-soft);
    transition: background 0.12s ease;

    &:hover {
      background: var(--bg-hover);
    }

    &:last-child {
      border-bottom: none;
    }
  }

  tbody td {
    padding: 6px 8px;
    vertical-align: middle;

    &.rank {
      width: 28px;
      color: var(--text-dim);
      font-size: 12px;
    }

    &.num {
      text-align: right;
      white-space: nowrap;
      width: 124px;
      font-size: 12.5px;
    }
  }
}

.game-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 200px;
}

.game-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.game-title {
  color: #f0f5fc;
  font-weight: 500;

  &:hover {
    color: var(--accent);
  }
}

.game-appid {
  font-size: 11.5px;
  color: var(--text-dim);
}

.hours-muted {
  color: var(--text-muted);
}

.hours-empty {
  color: var(--text-dim);
}

.recent-hours {
  color: var(--accent);
  font-weight: 600;
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
