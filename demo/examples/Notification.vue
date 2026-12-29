<script setup lang="ts">
import { ref } from 'vue'
import { Button, Notification } from '@mistora/ui'

const open = ref(false)
const read = ref(false)
</script>

<template>
  <div class="example-row">
    <Button type="primary" @click="read = false; open = true">查看导出通知</Button>
    <span v-if="read" class="example-note">已确认收到通知</span>
    <Notification v-model:open="open" message="月度报表已生成" type="success" :duration="0">
      32 条记录已完成汇总，可在导出中心查看。
      <template #action>
        <Button size="small" @click="read = true; open = false">知道了</Button>
      </template>
    </Notification>
  </div>
</template>
