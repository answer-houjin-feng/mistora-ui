<script setup lang="ts">
import { Input, InputNumber, Switch } from 'ant-design-vue'
import { Select } from '../controls/Select'
import type { ProFormField, ProFormValue } from '../types'

withDefaults(defineProps<{ field: ProFormField; value: ProFormValue; allowClear?: boolean }>(), {
  allowClear: undefined,
})
const emit = defineEmits<{ changeValue: [value: unknown] }>()
</script>

<template>
  <Switch v-if="field.type === 'switch'" :checked="value === true" :disabled="field.disabled" @update:checked="emit('changeValue', $event)" />
  <Select
    v-else-if="field.type === 'select'"
    :value="value as string | number | undefined"
    :options="field.options"
    :placeholder="field.placeholder"
    :disabled="field.disabled"
    :allow-clear="allowClear"
    @update:value="emit('changeValue', $event)"
  />
  <InputNumber
    v-else-if="field.type === 'number'"
    :value="value as number | undefined"
    :placeholder="field.placeholder"
    :disabled="field.disabled"
    @update:value="emit('changeValue', $event)"
  />
  <component
    :is="field.type === 'password' ? Input.Password : field.type === 'textarea' ? Input.TextArea : Input"
    v-else
    :value="value as string | undefined"
    :placeholder="field.placeholder"
    :disabled="field.disabled"
    :allow-clear="allowClear"
    @update:value="emit('changeValue', $event)"
  />
</template>
