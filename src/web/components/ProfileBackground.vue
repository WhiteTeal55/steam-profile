<template>
  <div v-if="activeBackground" class="profile-bg-layer">
    <video
      v-if="videoBackground"
      :key="`video-${backgroundKey}`"
      class="profile-bg-media"
      autoplay
      loop
      muted
      playsinline
      :poster="videoBackground.imageUrl ?? undefined"
      @error="bgVideoError = true"
    >
      <source
        v-if="videoBackground.movieWebmUrl"
        :src="videoBackground.movieWebmUrl"
        type="video/webm"
        @error="handleVideoSourceError('webm')"
      />
      <source
        v-if="videoBackground.movieMp4Url"
        :src="videoBackground.movieMp4Url"
        type="video/mp4"
        @error="handleVideoSourceError('mp4')"
      />
    </video>
    <img
      v-else-if="activeBackground.imageUrl"
      :key="`image-${backgroundKey}`"
      class="profile-bg-media"
      :src="activeBackground.imageUrl"
      :alt="activeBackground.name"
      @error="bgError = true"
    />
    <div class="profile-bg-scrim" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ProfileBackground } from '../../shared/types'

const props = defineProps<{
  background: ProfileBackground | null
}>()

const emit = defineEmits<{
  activeChange: [active: boolean]
}>()

const bgError = ref(false)
const bgVideoError = ref(false)

const activeBackground = computed(() =>
  props.background && !bgError.value ? props.background : null,
)

const videoBackground = computed(() => {
  const bg = activeBackground.value
  return bg && !bgVideoError.value && (bg.movieWebmUrl || bg.movieMp4Url) ? bg : null
})

const backgroundKey = computed(() => {
  const bg = activeBackground.value
  return bg ? `${bg.movieWebmUrl ?? ''}|${bg.movieMp4Url ?? ''}|${bg.imageUrl ?? ''}` : ''
})

watch(
  () => props.background,
  () => {
    bgError.value = false
    bgVideoError.value = false
  },
)

watch(
  () => Boolean(activeBackground.value),
  active => {
    emit('activeChange', active)
  },
  { immediate: true },
)

function handleVideoSourceError(kind: 'webm' | 'mp4'): void {
  const bg = activeBackground.value
  if (!bg) {
    return
  }
  if (kind === 'mp4' || !bg.movieMp4Url) {
    bgVideoError.value = true
  }
}
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.profile-bg-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: var(--bg);
}

.profile-bg-media {
  @include media-fill;
  object-position: center center;
}

.profile-bg-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(7, 13, 24, 0.08) 0%,
    rgba(7, 13, 24, 0.2) 55%,
    rgba(7, 13, 24, 0.34) 100%
  );
}
</style>
