<script setup lang="ts">
import { ref } from 'vue'
import { ProSearch } from '@mistora/ui'
import type { ProSearchField, ProSearchValues } from '@mistora/ui'

const fields: ProSearchField[] = [
  { name: 'keyword', label: '项目名称', placeholder: '输入关键词' },
  { name: 'stage', label: '阶段', type: 'select', options: [{ label: '进行中', value: 'active' }, { label: '已完成', value: 'done' }] },
  { name: 'mine', label: '仅查看我的项目', type: 'switch' },
]
const filters = ref<ProSearchValues>({})
const submitted = ref<ProSearchValues>()
const stages: Record<string, string> = { active: '进行中', done: '已完成' }
const summary = () => {
  if (!submitted.value) return '尚未查询'
  const { keyword, stage, mine } = submitted.value
  const parts = [
    keyword ? `名称包含「${keyword}」` : '',
    typeof stage === 'string' ? stages[stage] : '',
    mine ? '仅我的项目' : '',
  ].filter(Boolean)
  return parts.length ? parts.join('，') : '全部项目'
}
</script>

<template>
  <ProSearch v-model="filters" :fields="fields" :collapsed-count="2" @search="submitted = $event" @reset="submitted = $event" />
  <p class="example-note">已应用条件：{{ summary() }}</p>
</template>
