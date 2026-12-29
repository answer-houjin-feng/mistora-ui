<script setup lang="ts">
import { ref } from 'vue'
import { Button, Empty } from '@mistora/ui'

const showOnlyMine = ref(true)
</script>

<template>
  <div class="example-stack">
    <Empty v-if="showOnlyMine" :image-style="{ height: '48px' }">
      <template #description>暂无分配给我的工单</template>
      <Button size="small" @click="showOnlyMine = false">查看全部工单</Button>
    </Empty>
    <div v-else class="example-row">
      <span>工单 #1024：核对入库单</span>
      <Button size="small" @click="showOnlyMine = true">仅查看我的工单</Button>
    </div>
  </div>
</template>
