<template>
  <div class="game-cover">
    <img
      v-if="thumbUrl"
      :src="thumbUrl"
      :alt="alt"
      :class="{ 'is-icon': isIcon }"
      @error="handleError"
    />
    <span v-else>{{ appId }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  appId: number
  alt: string
  headerUrl: string
  iconUrl: string | null
}>()

const stage = ref(0)

watch(
  () => `${props.appId}|${props.headerUrl}|${props.iconUrl ?? ''}`,
  () => {
    stage.value = 0
  },
)

const isIcon = computed(() => stage.value === 1 && Boolean(props.iconUrl))

const thumbUrl = computed(() => {
  if (stage.value === 0) {
    return props.headerUrl
  }
  if (stage.value === 1 && props.iconUrl) {
    return props.iconUrl
  }
  return null
})

function handleError(): void {
  stage.value = stage.value === 0 && props.iconUrl ? 1 : 2
}
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.game-cover {
  @include flex-center;
  width: 78px;
  height: 36px;
  border-radius: 5px;
  overflow: hidden;
  background: var(--bg-input);
  border: 1px solid var(--border-control);
  flex-shrink: 0;
  color: var(--text-dim);
  font-size: 11px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);

  img {
    @include media-fill;

    &.is-icon {
      width: 32px;
      height: 32px;
      object-fit: contain;
    }
  }
}
</style>
