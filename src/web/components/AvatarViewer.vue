<template>
  <VModal :open="open" :title="displayName" actions-align="center" @close="emit('close')">
    <div class="avatar-viewer-stage" :class="{ 'has-frame': Boolean(avatarFrame) }">
      <SteamAvatar
        :src="avatarUrl"
        :alt="displayName"
        :frame="avatarFrame"
        :show-frame="showFrame"
        @frame-error="emit('frameError')"
      />
    </div>

    <template #actions>
      <VButton :href="avatarUrl" variant="primary" size="sm">打开原图 ↗</VButton>
      <VButton v-if="avatarFrame" :href="avatarFrame.imageUrl" variant="ghost" size="sm">
        打开头像框 ↗
      </VButton>
      <VButton v-if="avatarFrame" variant="ghost" size="sm" @click="showFrame = !showFrame">
        {{ showFrame ? '隐藏头像框' : '显示头像框' }}
      </VButton>
    </template>
  </VModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { AvatarFrame } from '../../shared/types'
import { VButton, VModal } from '../ui'
import SteamAvatar from './SteamAvatar.vue'

const props = defineProps<{
  open: boolean
  avatarUrl: string
  displayName: string
  avatarFrame: AvatarFrame | null
}>()

const emit = defineEmits<{
  close: []
  frameError: []
}>()

const showFrame = ref(true)

watch(
  () => props.open,
  open => {
    if (open) {
      showFrame.value = true
    }
  },
)
</script>

<style lang="scss" scoped>
.avatar-viewer-stage {
  position: relative;
  width: 220px;
  height: 220px;
  flex-shrink: 0;

  &.has-frame {
    margin: 24px;
  }
}
</style>
