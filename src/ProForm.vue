<script setup lang="ts">
import { Button, Form, FormItem } from 'ant-design-vue'
import FieldControl from './fields/FieldControl.vue'
import { rulesFor, useProFields } from './fields/useProFields'
import type { ProFormField, ProFormProps, ProFormValue, ProFormValues } from './types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ProFormProps>(), {
  layout: 'vertical',
  submitText: '提交',
  resetText: '重置',
})
const emit = defineEmits<{
  'update:modelValue': [values: ProFormValues]
  finish: [values: ProFormValues]
  finishFailed: [details: unknown]
  reset: [values: ProFormValues]
}>()
defineSlots<{
  field?: (scope: { field: ProFormField; value: ProFormValue; update: (value: ProFormValue) => void }) => unknown
  actions?: (scope: { submit: () => void; reset: () => void }) => unknown
}>()

const { form, values, update, reset } = useProFields(props, {
  update: (next) => emit('update:modelValue', next),
  reset: (next) => emit('reset', next),
})
const submit = () => {
  const element = form.value?.$el as HTMLFormElement | undefined
  element?.requestSubmit()
}
const finish = () => emit('finish', { ...values.value })

defineExpose({ submit, reset, validate: () => form.value?.validate() })
</script>

<template>
  <Form ref="form" class="mist-pro-form" v-bind="$attrs" :layout="layout" :model="values" @finish="finish" @finish-failed="emit('finishFailed', $event)">
    <FormItem v-for="field in fields" :key="field.name" :label="field.label" :name="field.name" :rules="rulesFor(field)">
      <slot name="field" :field="field" :value="values[field.name]" :update="(value) => update(field.name, value)">
        <FieldControl :field="field" :value="values[field.name]" @change-value="update(field.name, $event)" />
      </slot>
    </FormItem>
    <div class="mist-pro-form-actions">
      <slot name="actions" :submit="submit" :reset="reset">
        <Button type="primary" html-type="submit" :loading="loading">{{ submitText }}</Button>
        <Button html-type="button" @click="reset">{{ resetText }}</Button>
      </slot>
    </div>
  </Form>
</template>
