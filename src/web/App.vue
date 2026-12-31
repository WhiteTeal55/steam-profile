<template>
  <div class="app-root" :class="{ 'has-steam-bg': hasSteamBg }">
    <ProfileBackground
      :background="data?.profile.profileBackground ?? null"
      @active-change="hasSteamBg = $event"
    />

    <div class="page-shell">
      <header class="topbar">
        <div class="brand">
          <span class="brand-mark" />
          <span>Steam <em>Profile</em></span>
        </div>
        <SearchBar
          v-model="query"
          input-id="steam-query"
          input-name="steam-query"
          :loading="loading"
          placeholder="输入 SteamID64 / Vanity URL / Steam2 / Steam3 / s.team / 主页链接"
          @submit="handleSubmit"
        />
        <div class="topbar-actions">
          <VButton variant="ghost" @click="isApiKeyModalOpen = true">
            <span class="indicator-dot api-key-dot" :class="{ active: apiKey }" />
            <span>API 密钥</span>
          </VButton>
          <VButton
            href="https://github.com/WhiteTeal55/steam-profile"
            variant="ghost"
            class="github-link"
          >
            <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
              <path
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
              />
            </svg>
          </VButton>
        </div>
      </header>

      <VAlert v-if="!apiKey && !data && !errorMessage" tone="warn" class="setup-banner">
        尚未配置 Steam Web API 密钥，点击右上角「API 密钥」配置后即可拉取实时资料（仅存储在浏览器
        localStorage）。
      </VAlert>

      <VAlert v-if="errorMessage" tone="error">
        {{ errorMessage }}
      </VAlert>

      <VCard v-if="loading && !data" tag="div">
        <VLoading text="正在加载 Steam 账号信息..." />
      </VCard>

      <main v-else-if="data" class="content-stack">
        <VAlert v-for="warning in data.warnings" :key="warning" tone="warn">
          {{ warning }}
        </VAlert>

        <ProfileHeader
          :profile="data.profile"
          :identity="data.identity"
          :bans="data.bans"
          :loading="loading"
          :auto-refresh="autoRefresh"
          :auto-refresh-minutes="AUTO_REFRESH_MINUTES"
          @refresh="fetchProfile(data.identity.steamId64, 'replace')"
          @update:auto-refresh="handleAutoRefreshChange"
        />

        <div class="main-grid">
          <div class="left-column">
            <SteamIdentityCard :identity="data.identity" :links="data.links" />
            <footer class="footer-note tabular">
              <span>数据拉取时间：{{ updatedAtText }}</span>
              <span>SteamID64：{{ data.identity.steamId64 }}</span>
            </footer>
          </div>
          <RecentGamesCard :games="data.games" />
        </div>
      </main>

      <VCard v-else-if="!errorMessage" tag="div">
        <VEmpty text="请输入任意 SteamID 或主页链接开始查看。" />
      </VCard>
    </div>

    <ApiKeyModal
      :open="isApiKeyModalOpen"
      :model-value="apiKey"
      @close="isApiKeyModalOpen = false"
      @save="handleSaveApiKey"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import { parseSteamInput, resolveProfilePathInput } from '../shared/steam-id'
import type { ProfileViewModel } from '../shared/types'
import ApiKeyModal from './components/ApiKeyModal.vue'
import ProfileBackground from './components/ProfileBackground.vue'
import ProfileHeader from './components/ProfileHeader.vue'
import RecentGamesCard from './components/RecentGamesCard.vue'
import SteamIdentityCard from './components/SteamIdentityCard.vue'
import { formatUtcTimestamp } from './utils/formatters'
import {
  readAutoRefreshEnabled,
  readSteamApiKey,
  writeAutoRefreshEnabled,
  writeSteamApiKey,
} from './utils/storage'
import { SearchBar, VAlert, VButton, VCard, VEmpty, VLoading } from './ui'

const AUTO_REFRESH_MINUTES = 5

const query = ref('')
const loading = ref(false)
const errorMessage = ref<string | null>(null)
const data = ref<ProfileViewModel | null>(null)
const hasSteamBg = ref(false)
const apiKey = ref(readSteamApiKey())
const autoRefresh = ref(readAutoRefreshEnabled())
const isApiKeyModalOpen = ref(false)

function buildApiEndpoint(rawInput: string): { endpoint: string } | { error: string } {
  const parsed = parseSteamInput(rawInput)
  if (!parsed) {
    return { error: `无法识别的 Steam 标识：${rawInput}` }
  }
  if (parsed.kind === 'steamid64') {
    return { endpoint: `/api/profile/${parsed.steamId64}` }
  }
  return { endpoint: `/api/profile/id/${encodeURIComponent(parsed.vanity)}` }
}

function syncUrlPath(steamId64: string, historyMode: 'push' | 'replace'): void {
  const targetPath = `/${steamId64}`
  if (window.location.pathname === targetPath && !window.location.search) {
    return
  }
  window.history[historyMode === 'push' ? 'pushState' : 'replaceState'](null, '', targetPath)
}

async function fetchProfile(
  targetQuery?: string,
  historyMode: 'push' | 'replace' = 'replace',
): Promise<void> {
  const q = (targetQuery ?? query.value).trim()
  if (!q) {
    data.value = null
    errorMessage.value = null
    return
  }
  const resolved = buildApiEndpoint(q)
  if ('error' in resolved) {
    errorMessage.value = resolved.error
    return
  }

  loading.value = true
  errorMessage.value = null
  try {
    const headers: Record<string, string> = {}
    if (apiKey.value) {
      headers['X-Steam-API-Key'] = apiKey.value
    }
    const response = await fetch(resolved.endpoint, { headers })
    const payload = (await response.json()) as ProfileViewModel | { error?: string }
    if (!response.ok || !('identity' in payload)) {
      errorMessage.value =
        'error' in payload && payload.error ? payload.error : `请求失败（HTTP ${response.status}）`
      return
    }
    data.value = payload
    query.value = payload.identity.steamId64
    syncUrlPath(payload.identity.steamId64, historyMode)
    const titleName = payload.profile.personaName || payload.identity.steamId64
    document.title = `${titleName} · Steam Profile`
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error)
  } finally {
    loading.value = false
  }
}

watchEffect(onCleanup => {
  if (!autoRefresh.value || !apiKey.value || loading.value || !data.value) {
    return
  }
  const { steamId64 } = data.value.identity
  const timer = window.setTimeout(
    () => fetchProfile(steamId64, 'replace'),
    AUTO_REFRESH_MINUTES * 60_000,
  )
  onCleanup(() => window.clearTimeout(timer))
})

function handleSaveApiKey(nextKey: string): void {
  if (!writeSteamApiKey(nextKey)) {
    errorMessage.value = '浏览器拒绝写入 localStorage，无法保存 API 密钥。'
    return
  }
  apiKey.value = nextKey
  isApiKeyModalOpen.value = false
}

function handleAutoRefreshChange(enabled: boolean): void {
  autoRefresh.value = enabled
  writeAutoRefreshEnabled(enabled)
}

function handleSubmit(): void {
  fetchProfile(query.value, 'push')
}

function handlePopState(): void {
  const target = resolveProfilePathInput(window.location.pathname)
  query.value = target
  fetchProfile(target, 'replace')
}

const updatedAtText = computed(() =>
  data.value ? formatUtcTimestamp(data.value.fetchedAt / 1000, true) : '',
)

onMounted(() => {
  window.addEventListener('popstate', handlePopState)
  const initialTarget = resolveProfilePathInput(window.location.pathname)
  if (initialTarget) {
    query.value = initialTarget
  }
  fetchProfile(initialTarget, 'replace')
})

onBeforeUnmount(() => {
  window.removeEventListener('popstate', handlePopState)
})
</script>

<style lang="scss" scoped>
@use './styles/mixins' as *;

.app-root {
  position: relative;
  min-height: 100vh;
}

.page-shell {
  position: relative;
  z-index: 1;
  max-width: 1280px;
  margin: 0 auto;
  padding: 12px 20px 14px;
}

.topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  padding: 7px 12px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: rgba(11, 18, 32, 0.62);
  backdrop-filter: blur(12px) saturate(1.2);
  box-shadow:
    var(--highlight),
    0 8px 24px rgba(0, 0, 0, 0.24);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: #ffffff;
  white-space: nowrap;
  padding-left: 2px;

  em {
    font-style: normal;
    color: var(--accent);
    font-weight: 600;
  }
}

.brand-mark {
  @include circle-dot(10px);
  background: linear-gradient(135deg, #66c0f4, #1b7fb8);
  box-shadow: 0 0 12px rgba(102, 192, 244, 0.75);
}

.topbar-actions {
  display: flex;
  gap: 14px;
  flex-shrink: 0;
}

.github-link {
  width: 32px;
  padding: 0;
}

.api-key-dot {
  --dot-color: var(--warn);
}

.setup-banner {
  margin-bottom: 10px;
}

.content-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 1.14fr);
  gap: 12px;
  align-items: start;
}

.left-column {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.footer-note {
  padding: 2px 6px;
  font-size: 12px;
  color: rgba(214, 226, 240, 0.72);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
}

@media (max-width: 980px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-shell {
    padding: 14px 12px 40px;
  }
}
</style>
