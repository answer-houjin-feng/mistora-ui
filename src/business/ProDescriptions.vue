<script setup lang="ts">
import { computed } from 'vue'
import type { ProDescriptionsField, ProDescriptionsProps } from './types'

const props = withDefaults(defineProps<ProDescriptionsProps>(), { emptyText: '—' })
type ValueScope = { field: ProDescriptionsField; value: unknown; data: object }
defineSlots<{
  value?: (scope: ValueScope) => unknown
  [name: `value-${string}`]: ((scope: ValueScope) => unknown) | undefined
}>()

const entries = computed(() => props.fields.map((field) => ({
  field,
  value: Object.hasOwn(props.data, field.key) ? (props.data as Record<string, unknown>)[field.key] : undefined,
  data: props.data,
})))
</script>

<template>
  <dl class="mist-pro-descriptions">
    <div v-for="entry in entries" :key="entry.field.key" class="mist-pro-descriptions-item">
      <dt>{{ entry.field.label }}</dt>
      <dd>
        <slot :name="`value-${entry.field.key}`" v-bind="entry">
          <slot name="value" v-bind="entry">
            {{ entry.value == null || entry.value === '' ? emptyText : entry.value }}
          </slot>
        </slot>
      </dd>
    </div>
  </dl>
</template>
