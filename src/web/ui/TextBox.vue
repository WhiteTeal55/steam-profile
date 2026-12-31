<template>
  <input
    :id="id"
    :name="name"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :disabled="disabled"
    class="ui-textbox"
    @input="handleInput"
  />
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    id?: string
    name?: string
    type?: 'text' | 'search' | 'url' | 'password'
    placeholder?: string
    autocomplete?: string
    disabled?: boolean
  }>(),
  {
    id: undefined,
    name: undefined,
    type: 'text',
    placeholder: '',
    autocomplete: undefined,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function handleInput(event: Event): void {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<style lang="scss" scoped>
.ui-textbox {
  flex: 1;
  min-width: 0;
  height: 32px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-input);
  outline: none;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;

  &::placeholder {
    color: var(--text-dim);
  }

  &:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
}
</style>
