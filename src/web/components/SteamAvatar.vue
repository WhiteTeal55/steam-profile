<template>
  <div class="steam-avatar">
    <img
      v-if="showFrame && frame"
      :src="frame.imageUrl"
      :alt="frame.name"
      class="steam-avatar-frame"
      @error="emit('frameError')"
    />
    <img v-if="src" :src="src" :alt="alt" />
    <span v-else class="steam-avatar-fallback">{{ fallback }}</span>
    <slot name="overlay" />
  </div>
</template>

<script setup lang="ts">
import type { AvatarFrame } from '../../shared/types'

withDefaults(
  defineProps<{
    src: string | null
    alt: string
    frame?: AvatarFrame | null
    showFrame?: boolean
    fallback?: string
  }>(),
  {
    frame: null,
    showFrame: true,
    fallback: '',
  },
)

const emit = defineEmits<{
  frameError: []
}>()
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.steam-avatar {
  @include flex-center;
  position: relative;
  width: 100%;
  height: 100%;
  background: var(--bg-input);

  > img {
    @include media-fill;
  }
}

.steam-avatar-frame {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  transform: scale(1.22);
}

.steam-avatar-fallback {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-dim);
}
</style>
