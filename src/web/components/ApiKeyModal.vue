<template>
  <VModal :open="open" title="Steam Web API 密钥" max-width="460px" @close="emit('close')">
    <div class="api-key-body">
      <p class="api-key-desc">
        密钥仅保存在当前浏览器的 <code>localStorage</code>
        中，查询时通过请求头转发给本地代理访问 Steam Web API，不会写入服务端文件。
      </p>

      <form class="api-key-field" @submit.prevent="handleSave">
        <input
          id="steam-api-key-user"
          type="text"
          name="username"
          autocomplete="username"
          value="steam-web-api"
          readonly
          hidden
        />
        <label for="steam-api-key" class="api-key-label">API 密钥</label>
        <div class="api-key-input-row">
          <TextBox
            id="steam-api-key"
            v-model="draft"
            name="steam-api-key"
            type="password"
            autocomplete="new-password"
            :placeholder="
              modelValue ? '已保存密钥，输入新密钥可覆盖' : '输入 32 位 Steam Web API 密钥'
            "
          />
        </div>
      </form>

      <p class="api-key-hint">
        还没有密钥？前往
        <ExternalLink href="https://steamcommunity.com/dev/apikey">
          Steam API 密钥申请页面 ↗
        </ExternalLink>
        免费申请。
      </p>
    </div>

    <template #actions>
      <VButton
        v-if="modelValue"
        variant="danger"
        size="sm"
        class="api-key-clear-btn"
        @click="handleClear"
      >
        清除
      </VButton>
      <VButton variant="ghost" size="sm" @click="emit('close')">取消</VButton>
      <VButton variant="primary" size="sm" :disabled="!draft.trim()" @click="handleSave">
        保存
      </VButton>
    </template>
  </VModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ExternalLink, TextBox, VButton, VModal } from '../ui'

const props = defineProps<{
  open: boolean
  modelValue: string
}>()

const emit = defineEmits<{
  close: []
  save: [apiKey: string]
}>()

const draft = ref('')

watch(
  () => props.open,
  open => {
    if (open) {
      draft.value = ''
    }
  },
)

function handleSave(): void {
  const trimmed = draft.value.trim()
  if (!trimmed) {
    return
  }
  emit('save', trimmed)
}

function handleClear(): void {
  draft.value = ''
  emit('save', '')
}
</script>

<style lang="scss" scoped>
.api-key-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.api-key-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-muted);

  code {
    font-size: 12px;
    color: var(--text);
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid var(--divider);
    background: var(--divider-soft);
  }
}

.api-key-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.api-key-label {
  font-size: 12.5px;
  font-weight: 500;
  color: #d6e1ee;
}

.api-key-input-row {
  display: flex;
}

.api-key-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-dim);
}

.api-key-clear-btn {
  margin-right: auto;
}
</style>
