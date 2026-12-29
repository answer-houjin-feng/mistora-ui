<script setup lang="ts">
import { ProDescriptions } from '@mistora/ui'
import type { ProDescriptionsField } from '@mistora/ui'

const fields: ProDescriptionsField[] = [
  { key: 'name', label: '项目名称' },
  { key: 'progress', label: '已完成' },
  { key: 'owner', label: '负责人' },
]
const project = { name: '藤枝计划', progress: 0, owner: null }
</script>

<template>
  <ProDescriptions :fields="fields" :data="project" empty-text="暂未填写">
    <template #value-progress="{ value }">{{ value }} 项</template>
  </ProDescriptions>
</template>
