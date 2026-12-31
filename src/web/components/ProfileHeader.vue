<template>
  <VCard class="hero-card" :class="`state-${personaStatus.stateClass}`">
    <div class="hero-left">
      <div class="profile-main">
        <div
          class="playerAvatar profile_header_size"
          :class="{
            'has-frame': activeAvatarFrame,
            'is-clickable': profile.avatarUrl,
          }"
          @click="openAvatarModal"
        >
          <SteamAvatar
            :src="profile.avatarUrl"
            :alt="displayName"
            :frame="activeAvatarFrame"
            :fallback="initialLetter"
            @frame-error="avatarFrameError = true"
          >
            <template v-if="profile.avatarUrl" #overlay>
              <span class="avatar-hover-hint">查看头像</span>
            </template>
          </SteamAvatar>
        </div>

        <div class="profile-meta">
          <h1>{{ displayName }}</h1>

          <div class="profile-status-line">
            <span class="status-dot" />
            <span class="profile-status-text">
              <span class="profile-status-heading">{{ personaStatus.heading }}</span>
              <span
                v-if="personaStatus.detail"
                class="profile-status-detail"
                :class="personaStatus.detail.tone"
                >（{{ personaStatus.detail.label }}）</span
              >
              <ExternalLink
                v-if="personaStatus.game?.href"
                :href="personaStatus.game.href"
                class="profile-status-link game"
              >
                {{ personaStatus.game.name }}
              </ExternalLink>
              <span v-else-if="personaStatus.game" class="profile-status-link game">
                {{ personaStatus.game.name }}
              </span>
            </span>
          </div>

          <dl class="meta-grid tabular">
            <template v-if="age && createdUtc">
              <dt>账号年龄</dt>
              <dd>{{ age }}</dd>
            </template>
            <dt>注册时间</dt>
            <dd :class="{ 'meta-empty': !createdUtc }">
              {{ createdUtc ?? '—（资料未公开或暂未拉取）' }}
            </dd>
          </dl>
        </div>
      </div>

      <BanStatusPanel :bans="bans" />
    </div>

    <div class="hero-side">
      <div class="hero-side-top">
        <ExternalLink
          v-if="profile.level !== null"
          :href="badgesBaseUrl"
          class="persona_name persona_level"
        >
          等级
          <SteamLevel :level="profile.level" :size="28" />
          <span v-if="profile.xp !== null" class="level-xp tabular">
            {{ profile.xp.toLocaleString('en-US') }} XP
          </span>
        </ExternalLink>

        <div class="hero-actions">
          <VButton variant="ghost" size="sm" @click="emit('update:autoRefresh', !autoRefresh)">
            <span class="indicator-dot" :class="{ active: autoRefresh }" />
            <span>自动刷新（{{ autoRefreshMinutes }} 分钟）</span>
          </VButton>

          <VButton variant="ghost" size="sm" :disabled="loading" @click="emit('refresh')">
            {{ loading ? '刷新中...' : '刷新' }}
          </VButton>
        </div>
      </div>

      <div v-if="badges.length > 0" class="hero-badges-list">
        <SteamBadge
          v-for="badge in badges"
          :key="badge.key"
          :href="badge.href"
          :icon-url="badge.iconUrl"
          :title="badge.title"
          :xp="badge.xp"
          :description="badge.description"
          :fallback="badge.fallback"
        />
      </div>
    </div>

    <AvatarViewer
      v-if="profile.avatarUrl"
      :open="isAvatarModalOpen"
      :avatar-url="profile.avatarUrl"
      :display-name="displayName"
      :avatar-frame="activeAvatarFrame"
      @close="isAvatarModalOpen = false"
      @frame-error="avatarFrameError = true"
    />
  </VCard>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { BadgeInfo, BansInfo, ProfileSummary, SteamIdentity } from '../../shared/types'
import { formatAccountAge, formatLastOnlineAgo, formatUtcTimestamp } from '../utils/formatters'
import { ExternalLink, VButton, VCard } from '../ui'
import AvatarViewer from './AvatarViewer.vue'
import BanStatusPanel from './BanStatusPanel.vue'
import SteamAvatar from './SteamAvatar.vue'
import SteamBadge from './SteamBadge.vue'
import SteamLevel from './SteamLevel.vue'

const props = defineProps<{
  profile: ProfileSummary
  identity: SteamIdentity
  bans: BansInfo
  loading: boolean
  autoRefresh: boolean
  autoRefreshMinutes: number
}>()

const emit = defineEmits<{
  refresh: []
  'update:autoRefresh': [enabled: boolean]
}>()

interface StatusDetail {
  label: string
  tone: string
}

const PERSONA_SUB_STATES: Record<number, StatusDetail> = {
  2: { label: '忙碌', tone: 'busy' },
  3: { label: '离开', tone: 'away' },
  4: { label: '打盹', tone: 'snooze' },
  5: { label: '想要交易', tone: 'trade' },
  6: { label: '想要游戏', tone: 'play' },
}

interface BadgeCard extends BadgeInfo {
  key: string
  href: string
  fallback: string
}

interface PersonaStatus {
  stateClass: 'in-game' | 'online' | 'offline'
  heading: string
  detail?: StatusDetail
  game?: {
    name: string
    href?: string
  }
}

const displayName = computed(() => props.profile.personaName || props.identity.steamId64)
const initialLetter = computed(() => displayName.value.slice(0, 1).toUpperCase())
const age = computed(() =>
  props.profile.timeCreated ? formatAccountAge(props.profile.timeCreated) : null,
)
const createdUtc = computed(() =>
  props.profile.timeCreated ? formatUtcTimestamp(props.profile.timeCreated) : null,
)

const avatarFrameError = ref(false)
const isAvatarModalOpen = ref(false)
const activeAvatarFrame = computed(() =>
  props.profile.avatarFrame && !avatarFrameError.value ? props.profile.avatarFrame : null,
)

function openAvatarModal(): void {
  if (props.profile.avatarUrl) {
    isAvatarModalOpen.value = true
  }
}

watch(
  () => props.identity.steamId64,
  () => {
    isAvatarModalOpen.value = false
  },
)

watch(
  () => props.profile.avatarFrame?.imageUrl,
  () => {
    avatarFrameError.value = false
  },
)

const badgesBaseUrl = computed(
  () => `https://steamcommunity.com/profiles/${props.identity.steamId64}/badges`,
)

const badges = computed<BadgeCard[]>(() => {
  const { yearsBadge, communityAmbassadorBadge, gameCollectorBadge } = props.profile
  const list: BadgeCard[] = []
  const pushBadge = (key: string, id: number, badge: BadgeInfo, fallback: string): void => {
    list.push({ ...badge, key, href: `${badgesBaseUrl.value}/${id}`, fallback })
  }
  if (yearsBadge) {
    pushBadge('years', 1, yearsBadge, `${yearsBadge.years} 年`)
  }
  if (communityAmbassadorBadge) {
    pushBadge('community', 2, communityAmbassadorBadge, '社区')
  }
  if (gameCollectorBadge) {
    pushBadge('collector', 13, gameCollectorBadge, gameCollectorBadge.tier)
  }
  return list
})

const personaStatus = computed<PersonaStatus>(() => {
  const { gameExtraInfo, gameId, personaState, lastLogoff } = props.profile
  const sub = personaState !== null ? PERSONA_SUB_STATES[personaState] : undefined
  if (gameExtraInfo) {
    return {
      stateClass: 'in-game',
      heading: '当前游戏中',
      detail: sub,
      game: {
        name: gameExtraInfo,
        href: gameId ? `https://store.steampowered.com/app/${gameId}` : undefined,
      },
    }
  }
  if (personaState !== null && personaState > 0) {
    return { stateClass: 'online', heading: '当前在线', detail: sub }
  }
  if (personaState === 0) {
    const lastSeen = lastLogoff ? formatLastOnlineAgo(lastLogoff) : null
    return {
      stateClass: 'offline',
      heading: '当前离线',
      detail: lastSeen ? { label: `上次在线：${lastSeen}`, tone: 'last-seen' } : undefined,
    }
  }
  return { stateClass: 'offline', heading: '状态：—' }
})
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.hero-card {
  position: relative;
  display: flex;
  gap: 20px;
  overflow: hidden;
  padding: 12px 20px;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(circle at 110px 50%, var(--hero-glow), transparent 44%);
  }

  &.state-online {
    --hero-glow: rgba(87, 203, 222, 0.16);
    --state-color: var(--steam-online);
    --avatar-bg: linear-gradient(to bottom, #53a4c4 5%, #458097 95%);
  }

  &.state-in-game {
    --hero-glow: rgba(144, 186, 60, 0.19);
    --state-color: var(--steam-ingame);
    --avatar-bg: linear-gradient(to bottom, #8fb93b 5%, #6e8c31 95%);
  }

  &.state-offline {
    --hero-glow: rgba(143, 152, 160, 0.08);
    --state-color: var(--steam-offline);
    --avatar-bg: linear-gradient(to bottom, #6a6a6a 5%, #555555 95%);
  }
}

.hero-left {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-width: 0;
  flex: 1;
}

.profile-main {
  display: flex;
  align-items: center;
  gap: 20px;
  min-width: 0;
  flex: 1;
}

.playerAvatar.profile_header_size {
  position: relative;
  width: 112px;
  height: 112px;
  padding: 2px;
  flex-shrink: 0;
  background: var(--avatar-bg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.44);

  &.has-frame {
    margin: 11px;
  }

  &.is-clickable {
    cursor: pointer;

    &:hover,
    &:focus-visible {
      .avatar-hover-hint {
        opacity: 1;
      }
    }
  }
}

.avatar-hover-hint {
  position: absolute;
  inset: auto 0 0 0;
  z-index: 2;
  padding: 4px 0;
  text-align: center;
  font-size: 11.5px;
  font-weight: 500;
  color: #ffffff;
  background: rgba(7, 13, 24, 0.72);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.profile-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 600;
    line-height: 1.16;
    letter-spacing: -0.015em;
    word-break: break-word;
    color: #ffffff;
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
  }
}

.profile-status-line {
  $line-height: 1.35;
  $dot-size: 8px;

  display: flex;
  align-items: flex-start;
  font-size: 13.5px;
  line-height: $line-height;
  color: var(--state-color);
  --dot-color: var(--state-color);

  .status-dot {
    @include circle-dot($dot-size);
    margin: calc((#{$line-height}em - #{$dot-size}) / 2) 7px 0 0;
    background: var(--dot-color);
    box-shadow: 0 0 8px var(--dot-color);
  }
}

.profile-status-text {
  min-width: 0;
}

.profile-status-heading {
  font-weight: 500;
}

.profile-status-link {
  margin-left: 7px;
  font-size: 13px;
}

.profile-status-detail {
  font-size: 12.5px;
}

.profile-status-detail + .profile-status-link {
  margin-left: 1px;
}

$status-detail-colors: (
  busy: var(--danger),
  away: var(--warn),
  snooze: #a78bfa,
  trade: #fb923c,
  play: var(--steam-ingame),
  game: #d4ec96,
  last-seen: var(--text-dim),
);

@each $tone, $color in $status-detail-colors {
  .profile-status-text .#{$tone} {
    color: $color;
  }
}

.meta-grid {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 4px 12px;
  margin: 3px 0 0;
  padding-top: 9px;
  border-top: 1px solid var(--divider);
  font-size: 12.5px;
  line-height: 1.4;

  dt {
    color: var(--text-dim);
    white-space: nowrap;
  }

  dd {
    margin: 0;
    color: #d6e1ee;
    min-width: 0;
  }
}

.meta-empty {
  color: var(--text-dim);
}

.hero-side {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 550px;
  max-width: 50%;
  flex-shrink: 0;
  padding-left: 20px;
  border-left: 1px solid var(--divider);
}

.hero-side-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  flex-wrap: wrap;
}

.hero-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.persona_level {
  @include surface-panel;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 44px;
  padding: 0 15px;
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  color: #e5e5e5;
  text-decoration: none;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease;

  &:hover {
    color: #ffffff;
    background: rgba(0, 0, 0, 0.42);
    border-color: var(--accent-border);
    text-decoration: none;
  }

  .level-xp {
    color: var(--accent);
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
  }
}

.hero-badges-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

@media (max-width: 1120px) {
  .hero-left {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
}

@media (max-width: 980px) {
  .hero-card {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }

  .hero-side {
    width: 100%;
    max-width: none;
    padding-left: 0;
    padding-top: 14px;
    border-left: none;
    border-top: 1px solid var(--divider);
  }

  .hero-badges-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 8px;
  }
}

@media (max-width: 640px) {
  .hero-card {
    padding: 16px;
  }

  .profile-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .playerAvatar.profile_header_size {
    width: 104px;
    height: 104px;

    &.has-frame {
      margin: 10px;
    }
  }

  .profile-meta h1 {
    font-size: 24px;
  }
}
</style>
