<template>
  <form class="search-form" @submit.prevent="emit('submit')">
    <TextBox
      :id="inputId"
      :name="inputName"
      :model-value="modelValue"
      :placeholder="placeholder"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <VButton type="submit" variant="primary" :disabled="loading">
      {{ loading ? loadingText : submitText }}
    </VButton>
  </form>
</template>

<script setup lang="ts">
import TextBox from './TextBox.vue'
import VButton from './VButton.vue'

withDefaults(
  defineProps<{
    modelValue: string
    loading?: boolean
    placeholder?: string
    inputId?: string
    inputName?: string
    submitText?: string
    loadingText?: string
  }>(),
  {
    loading: false,
    placeholder: '',
    inputId: 'search-input',
    inputName: 'search-input',
    submitText: '查询',
    loadingText: '查询中...',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: []
}>()
</script>

<style lang="scss" scoped>
.search-form {
  display: flex;
  flex: 1;
  min-width: 240px;
  gap: 8px;
}
</style>
