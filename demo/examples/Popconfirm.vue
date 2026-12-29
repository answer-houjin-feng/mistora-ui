<script setup lang="ts">
import { ref } from 'vue'
import { Button, Popconfirm } from '@mistora/ui'

const result = ref('待复核')
</script>

<template>
  <div class="example-row">
    <Popconfirm title="确认盘点明细已核对？" ok-text="确认复核" cancel-text="稍后"
      @confirm="result = '已复核'" @cancel="result = '待复核（已取消）'">
      <Button :disabled="result === '已复核'">完成复核</Button>
    </Popconfirm>
    <span class="example-note">{{ result }}</span>
  </div>
</template>
