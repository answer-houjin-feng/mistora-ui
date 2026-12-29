<script setup lang="ts">
import { ref } from 'vue'
import { Button, Progress } from '@mistora/ui'

const total = 4
const audited = ref(1)
const formatProgress = () => `${audited.value}/${total}`
</script>

<template>
  <div class="example-stack">
    <Progress aria-label="盘点完成进度" :percent="audited / total * 100" :format="formatProgress" :status="audited === total ? 'success' : 'active'" />
    <div class="example-row">
      <Button :disabled="audited === total" @click="audited += 1">登记一批盘点完成</Button>
    </div>
  </div>
</template>
