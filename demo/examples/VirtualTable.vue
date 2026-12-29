<script setup lang="ts">
import { ref } from 'vue'
import { Button, VirtualTable, type VirtualColumn } from '@mistora/ui'

const empty = ref(false)
const columns: VirtualColumn[] = [
  { title: '订单编号', dataIndex: 'order', width: 126 },
  { title: '客户', dataIndex: 'customer' },
  { title: '状态', dataIndex: 'status', width: 108 },
  { title: '金额', dataIndex: 'amount', width: 132, align: 'right' },
]
const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
const rows = Array.from({ length: 10_000 }, (_, index) => ({
  id: index + 1, order: `MO-${String(index + 1).padStart(5, '0')}`,
  customer: `客户 ${index + 1}`, status: ['已完成', '处理中', '待支付'][index % 3],
  amount: currency.format((index % 48 + 1) * 126.5),
}))
</script>

<template>
  <div class="preview-tools">
    <span class="data-indicator">{{ empty ? 0 : rows.length.toLocaleString('zh-CN') }} 条记录</span>
    <Button @click="empty = !empty">{{ empty ? '恢复数据' : '清空数据' }}</Button>
  </div>
  <VirtualTable :data-source="empty ? [] : rows" :columns="columns" row-key="id" :height="416" :row-height="48">
    <template #bodyCell="{ column, text }">
      <span v-if="column.dataIndex === 'status'" class="status-pill"
        :class="text === '已完成' ? 'done' : text === '处理中' ? 'active' : 'pending'">{{ text }}</span>
      <code v-else-if="column.dataIndex === 'order'">{{ text }}</code>
      <template v-else>{{ text }}</template>
    </template>
    <template #empty>暂无订单</template>
  </VirtualTable>
</template>
