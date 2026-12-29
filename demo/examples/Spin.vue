<script setup lang="ts">
import { ref } from 'vue'
import { Button, Spin } from '@mistora/ui'

const syncing = ref(false)
</script>

<template>
  <div class="example-stack">
    <div class="example-row">
      <Button @click="syncing = !syncing">{{ syncing ? '结束模拟同步' : '模拟库存同步' }}</Button>
    </div>
    <Spin :spinning="syncing" size="small" tip="同步库存中">
      <p aria-live="polite">{{ syncing ? '等待同步结果' : '本地库存记录：48 条' }}</p>
    </Spin>
  </div>
</template>
