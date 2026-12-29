<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, ProTable, Tag } from '@mistora/ui'

const columns = [
  { title: '订单编号', dataIndex: 'order' }, { title: '客户', dataIndex: 'customer' },
  { title: '状态', dataIndex: 'status' }, { title: '金额', dataIndex: 'amount', align: 'right' as const },
]
const customers = ['云端工作室', '北屿设计', '好天气', '白日制造', '逐浪科技', '栖居空间']
const offset = ref(0)
const rows = computed(() => customers.map((customer, index) => {
  const id = index + offset.value + 1
  return {
    id, customer, order: `MO-${String(id).padStart(5, '0')}`,
    status: id % 2 ? '已完成' : '处理中', amount: `¥${(id * 126.5).toFixed(2)}`,
  }
}))
</script>

<template>
  <ProTable title="近期订单" :columns="columns" :data-source="rows" row-key="id"
    :pagination="false" :scroll="{ x: 510 }" size="small">
    <template #toolbar>
      <Button size="small" @click="offset = offset ? 0 : customers.length">刷新数据</Button>
    </template>
    <template #bodyCell="{ column, text }">
      <Tag v-if="column.dataIndex === 'status'" :color="text === '已完成' ? 'green' : 'blue'">{{ text }}</Tag>
      <template v-else>{{ text }}</template>
    </template>
  </ProTable>
</template>
