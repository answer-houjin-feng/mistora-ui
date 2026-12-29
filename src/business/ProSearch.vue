<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Form, FormItem } from 'ant-design-vue'
import FieldControl from '../fields/FieldControl.vue'
import { rulesFor, useProFields } from '../fields/useProFields'
import type { ProFormValue } from '../types'
import type { ProSearchField, ProSearchProps, ProSearchValues } from './types'

const props = withDefaults(defineProps<ProSearchProps>(), {
  collapsed: undefined,
  collapsedCount: 3,
  searchText: '查询',
  resetText: '重置',
})
const emit = defineEmits<{
  'update:modelValue': [values: ProSearchValues]
  'update:collapsed': [collapsed: boolean]
  search: [values: ProSearchValues]
  searchFailed: [details: unknown]
  reset: [values: ProSearchValues]
}>()
defineSlots<{
  field?: (scope: { field: ProSearchField; value: ProFormValue; update: (value: ProFormValue) => void }) => unknown
  actions?: (scope: { collapsed: boolean; collapseAvailable: boolean; toggle: () => void; reset: () => void }) => unknown
}>()

const { values, update, reset } = useProFields(props, {
  update: (next) => emit('update:modelValue', next),
  reset: (next) => emit('reset', next),
})
const localCollapsed = ref(true)
const collapsed = computed(() => props.collapsed ?? localCollapsed.value)
const visibleCount = computed(() => Number.isFinite(props.collapsedCount) ? Math.max(0, Math.floor(props.collapsedCount)) : props.fields.length)
const collapseAvailable = computed(() => props.fields.length > visibleCount.value)

function setCollapsed(next: boolean) {
  localCollapsed.value = next
  emit('update:collapsed', next)
}

function toggle() {
  if (collapseAvailable.value) setCollapsed(!collapsed.value)
}

function finish() {
  if (!props.loading) emit('search', { ...values.value })
}

function finishFailed(details: unknown) {
  if (collapsed.value && collapseAvailable.value) setCollapsed(false)
  emit('searchFailed', details)
}
</script>

<template>
  <Form ref="form" class="mist-pro-search" layout="vertical" :model="values" @finish="finish" @finish-failed="finishFailed">
    <div class="mist-pro-search-fields">
      <!-- 折叠只隐藏原生容器，字段保持注册；展开后表单项仍直接参与外层网格布局。 -->
      <div
        v-for="(field, index) in fields"
        v-show="!collapsed || index < visibleCount"
        :key="field.name"
        class="mist-pro-search-fields"
        style="display: contents"
      >
        <FormItem :label="field.label" :name="field.name" :rules="rulesFor(field)">
          <slot name="field" :field="field" :value="values[field.name]" :update="(value) => update(field.name, value)">
            <FieldControl :field="field" :value="values[field.name]" allow-clear @change-value="update(field.name, $event)" />
          </slot>
        </FormItem>
      </div>
    </div>
    <div class="mist-pro-search-actions">
      <slot name="actions" :collapsed="collapsed" :collapse-available="collapseAvailable" :toggle="toggle" :reset="reset">
        <Button v-if="collapseAvailable" type="link" html-type="button" :aria-expanded="!collapsed" @click="toggle">
          {{ collapsed ? '展开筛选' : '收起筛选' }}
        </Button>
        <Button html-type="button" @click="reset">{{ resetText }}</Button>
        <Button type="primary" html-type="submit" :loading="loading">{{ searchText }}</Button>
      </slot>
    </div>
  </Form>
</template>
