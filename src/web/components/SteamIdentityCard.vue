<template>
  <VCard title="SteamID" class="steam-identity-card">
    <KeyValueTable :rows="rows">
      <template #value="{ row }">
        <div class="value-with-copy">
          <ExternalLink v-if="row.href" :href="row.href" class="mono kv-value">
            {{ row.value }}
          </ExternalLink>
          <span v-else class="mono kv-value">{{ row.value }}</span>

          <CopyButton v-if="row.value !== '—'" :text="row.value" class="row-copy-btn" />
        </div>
      </template>
    </KeyValueTable>

    <LinkGrid title="Steam 快捷链接" :links="links" :columns="3" />
  </VCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SteamIdentity, SteamLink } from '../../shared/types'
import { CopyButton, ExternalLink, KeyValueTable, LinkGrid, VCard, type KeyValueRow } from '../ui'

const props = defineProps<{
  identity: SteamIdentity
  links: SteamLink[]
}>()

const rows = computed<KeyValueRow[]>(() => [
  {
    key: 'profileUrl',
    label: 'SteamID URL',
    value: props.identity.profileUrl,
    href: props.identity.profileUrl,
  },
  {
    key: 'vanityUrl',
    label: 'Vanity URL',
    value: props.identity.vanityUrl ?? '—',
    href: props.identity.vanityUrl
      ? `https://steamcommunity.com/id/${encodeURIComponent(props.identity.vanityUrl)}`
      : undefined,
  },
  {
    key: 'accountId',
    label: 'AccountID',
    value: props.identity.accountId,
  },
  {
    key: 'steamId64',
    label: 'SteamID',
    value: props.identity.steamId64,
  },
  {
    key: 'steam2Id',
    label: 'Steam2 ID',
    value: props.identity.steam2Id,
  },
  {
    key: 'steam3Id',
    label: 'Steam3 ID',
    value: props.identity.steam3Id,
  },
  {
    key: 'steam3Hex',
    label: 'Steam3 Hex',
    value: props.identity.steam3Hex,
  },
  {
    key: 'shortUrl',
    label: '短链接',
    value: props.identity.shortUrl,
    href: props.identity.shortUrl,
  },
  {
    key: 'cs2FriendCode',
    label: 'CS2 好友码',
    value: props.identity.cs2FriendCode,
  },
])
</script>

<style lang="scss" scoped>
.steam-identity-card {
  :deep(.kv-row:hover) .row-copy-btn,
  :deep(.kv-row:focus-within) .row-copy-btn {
    opacity: 1;
    pointer-events: auto;
  }
}

.value-with-copy {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kv-value {
  min-width: 0;
  color: var(--text);
}

a.kv-value {
  color: var(--accent);
}

.row-copy-btn {
  opacity: 0;
  pointer-events: none;

  &.copied {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
