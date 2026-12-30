<script setup lang="ts">
import { StatusTag } from '@mistora/ui'
import type { StatusTagItem } from '@mistora/ui'

const statuses = {
  0: { label: '草稿', tone: 'neutral' },
  1: { label: '等待审核', tone: 'warning' },
  2: { label: '已发布', tone: 'success' },
} satisfies Record<number, StatusTagItem>
</script>

<template>
  <div class="status-demo">
    <StatusTag v-for="status in [0, 1, 2, 9]" :key="status" :status="status" :statuses="statuses" />
  </div>
</template>

<style scoped lang="scss">
.status-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
