<template>
  <button type="button" class="copy-btn" :class="{ copied }" @click="handleCopy">
    {{ copied ? copiedLabel : label }}
  </button>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    label?: string
    copiedLabel?: string
    resetMs?: number
  }>(),
  {
    label: '复制',
    copiedLabel: '已复制',
    resetMs: 1400,
  },
)

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

function clearCopyTimer(): void {
  if (copyTimer) {
    clearTimeout(copyTimer)
    copyTimer = null
  }
}

interface LegacyClipboardDocument {
  execCommand?: (commandId: string) => boolean
}

function fallbackCopy(text: string): boolean {
  const el = Object.assign(document.createElement('textarea'), { value: text, readOnly: true })
  el.style.cssText = 'position:fixed;opacity:0'
  document.body.append(el)
  try {
    el.select()
    return (document as LegacyClipboardDocument).execCommand?.('copy') ?? false
  } finally {
    el.remove()
  }
}

async function writeClipboard(text: string): Promise<boolean> {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return true
  }
  return fallbackCopy(text)
}

async function handleCopy(): Promise<void> {
  if (!props.text) {
    return
  }
  clearCopyTimer()
  try {
    copied.value = await writeClipboard(props.text)
    if (copied.value) {
      copyTimer = setTimeout(() => {
        copied.value = false
        copyTimer = null
      }, props.resetMs)
    }
  } catch {
    copied.value = false
  }
}

onBeforeUnmount(clearCopyTimer)
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.copy-btn {
  @include control-surface;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.2;
  user-select: none;
  flex-shrink: 0;
  transition:
    opacity 0.14s ease,
    color 0.14s ease,
    border-color 0.14s ease,
    background 0.14s ease,
    transform 0.12s ease;

  &:active {
    transform: translateY(1px);
  }

  &.copied,
  &.copied:hover {
    color: var(--good);
    background: var(--good-soft);
    border-color: rgba(74, 222, 128, 0.45);
  }
}
</style>
