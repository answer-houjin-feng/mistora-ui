<script setup lang="ts">
import { ref } from 'vue'
import { Input } from '@mistora/ui'

const orderNumber = ref('')
</script>

<template>
  <div class="example-stack">
    <Input v-model:value="orderNumber" aria-label="订单编号" placeholder="输入订单编号" allow-clear />
    <span class="example-note">筛选条件：{{ orderNumber || '不限订单编号' }}</span>
  </div>
</template>
