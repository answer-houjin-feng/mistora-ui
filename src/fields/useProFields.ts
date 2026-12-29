import { computed, ref, useTemplateRef } from 'vue'
import type { FormInstance } from 'ant-design-vue'
import type { ProFormField, ProFormRule, ProFormValues } from '../types'

interface FieldModel {
  fields: readonly ProFormField[]
  modelValue?: ProFormValues
}

export function rulesFor(field: ProFormField): ProFormRule[] {
  return [
    ...(field.required ? [{ required: true, message: `请填写${field.label}` }] : []),
    ...(field.rules ?? []),
  ]
}

export function useProFields(props: FieldModel, events: {
  update: (values: ProFormValues) => void
  reset: (values: ProFormValues) => void
}) {
  const form = useTemplateRef<FormInstance>('form')
  const localValues = ref<ProFormValues>({})
  const values = computed(() => props.modelValue ?? localValues.value)

  function write(next: ProFormValues) {
    localValues.value = next
    events.update(next)
  }

  function update(name: string, value: unknown) {
    if (value == null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      write({ ...values.value, [name]: value })
    }
  }

  function reset() {
    const next = { ...values.value }
    for (const { name } of props.fields) delete next[name]
    write(next)
    form.value?.clearValidate()
    events.reset(next)
  }

  return { form, values, update, reset }
}
