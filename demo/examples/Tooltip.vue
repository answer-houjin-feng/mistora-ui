<script setup lang="ts">
import { ref } from 'vue'
import { Button, Tooltip } from '@mistora/ui'

const open = ref(false)
</script>

<template>
  <div class="example-row">
    <Tooltip v-model:open="open" trigger="click" placement="top" title="周转率 = 年销售成本 ÷ 平均库存成本">
      <Button>查看周转率口径</Button>
    </Tooltip>
    <span class="example-note">说明{{ open ? '已展开' : '已收起' }}</span>
  </div>
</template>
