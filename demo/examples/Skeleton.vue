<script setup lang="ts">
import { ref } from 'vue'
import { Button, Skeleton } from '@mistora/ui'

const loading = ref(true)
</script>

<template>
  <div class="example-stack">
    <div class="example-row">
      <Button @click="loading = !loading">{{ loading ? '显示已加载的资料' : '预览加载状态' }}</Button>
    </div>
    <Skeleton :loading="loading" active avatar :paragraph="{ rows: 2 }">
      <p>供应商：华东物流 · 合作状态：正常</p>
    </Skeleton>
  </div>
</template>
