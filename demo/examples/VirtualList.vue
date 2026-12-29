<script setup lang="ts">
import { ref } from 'vue'
import { Button, VirtualList } from '@mistora/ui'

const empty = ref(false)
const items = Array.from({ length: 2_000 }, (_, index) => ({
  id: index + 1, name: `项目成员 ${index + 1}`, number: `MO-${String(index + 1).padStart(5, '0')}`,
}))
</script>

<template>
  <div class="preview-tools">
    <span class="data-indicator">{{ empty ? 0 : items.length.toLocaleString('zh-CN') }} 条记录</span>
    <Button @click="empty = !empty">{{ empty ? '恢复数据' : '清空数据' }}</Button>
  </div>
  <VirtualList :items="empty ? [] : items" item-key="id" :height="320">
    <template #default="{ item, index }">
      <div class="demo-list-row">
        <span class="avatar tone-cyan">{{ index + 1 }}</span>
        <strong>{{ item.name }}</strong><span>{{ item.number }}</span>
      </div>
    </template>
    <template #empty>暂无成员</template>
  </VirtualList>
</template>
