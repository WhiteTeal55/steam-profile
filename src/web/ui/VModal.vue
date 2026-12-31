<template>
  <Teleport to="body">
    <Transition name="v-modal">
      <div v-if="open" class="v-modal-backdrop" @click.self="emit('close')">
        <div class="v-modal-panel" :style="{ width: `min(92vw, ${maxWidth})` }">
          <div class="v-modal-header">
            <span class="v-modal-title ellipsis">{{ title }}</span>
            <button type="button" class="v-modal-close" @click="emit('close')">
              <svg viewBox="0 0 16 16" width="14" height="14">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          </div>

          <div class="v-modal-body">
            <slot />
          </div>

          <div
            v-if="$slots.actions"
            class="v-modal-actions"
            :class="{ 'align-center': actionsAlign === 'center' }"
          >
            <slot name="actions" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    maxWidth?: string
    actionsAlign?: 'end' | 'center'
  }>(),
  {
    maxWidth: '400px',
    actionsAlign: 'end',
  },
)

const emit = defineEmits<{
  close: []
}>()

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    emit('close')
  }
}

watch(
  () => props.open,
  open => {
    if (open) {
      window.addEventListener('keydown', handleKeydown)
    } else {
      window.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.v-modal-backdrop {
  @include flex-center;
  position: fixed;
  inset: 0;
  z-index: 1000;
  padding: 24px;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(8px);
}

.v-modal-panel {
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 48px);
  overflow: hidden;
  border-radius: var(--radius);
  border: 1px solid var(--border-strong);
  background: rgba(13, 21, 36, 0.92);
  backdrop-filter: blur(16px) saturate(1.2);
  box-shadow:
    var(--highlight),
    0 28px 80px rgba(0, 0, 0, 0.68);
}

.v-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--divider);
  flex-shrink: 0;
}

.v-modal-title {
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
}

.v-modal-close {
  @include flex-center(true);
  @include control-surface;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 6px;
  flex-shrink: 0;
  transition:
    background-color 0.14s ease,
    color 0.14s ease,
    border-color 0.14s ease,
    transform 0.12s ease;

  &:active {
    transform: scale(0.95);
  }
}

.v-modal-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
}

.v-modal-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--divider);
  background: rgba(0, 0, 0, 0.2);
  flex-shrink: 0;

  &.align-center {
    justify-content: center;
  }
}

.v-modal-enter-active,
.v-modal-leave-active {
  transition: opacity 0.18s ease;

  .v-modal-panel {
    transition:
      opacity 0.18s ease,
      transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  }
}

.v-modal-enter-from,
.v-modal-leave-to {
  opacity: 0;

  .v-modal-panel {
    opacity: 0;
    transform: translateY(8px) scale(0.97);
  }
}
</style>
