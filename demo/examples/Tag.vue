<script setup lang="ts">
import { ref } from 'vue'
import { Button, Tag } from '@mistora/ui'

const showFilter = ref(true)
</script>

<template>
  <div class="example-row">
    <Tag v-if="showFilter" color="blue" closable @close="showFilter = false">仅待审核</Tag>
    <Button v-else size="small" @click="showFilter = true">恢复筛选</Button>
    <span class="example-note">范围：{{ showFilter ? '待审核工单' : '全部工单' }}</span>
  </div>
</template>
