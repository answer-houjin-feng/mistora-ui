<script setup lang="ts">
import { ref } from 'vue'
import { Button, Drawer } from '@mistora/ui'

const open = ref(false)
const reviewed = ref(false)

function markReviewed() {
  reviewed.value = true
  open.value = false
}
</script>

<template>
  <div class="example-row">
    <Button @click="open = true">查看调拨单</Button>
    <span class="example-note">{{ reviewed ? '已阅' : '未阅' }}</span>
    <Drawer v-model:open="open" title="调拨单 TR-024" placement="right">
      <template #extra>
        <Button type="primary" @click="markReviewed">标记已阅</Button>
      </template>
      上海仓 → 深圳仓：办公耗材 20 箱。
    </Drawer>
  </div>
</template>
