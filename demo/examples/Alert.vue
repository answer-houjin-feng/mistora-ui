<script setup lang="ts">
import { ref } from 'vue'
import { Alert, Button } from '@mistora/ui'

const dismissed = ref(false)
</script>

<template>
  <div class="example-stack">
    <Alert v-if="!dismissed" type="warning" message="2 条库存记录待复核" show-icon closable @close="dismissed = true" />
    <div v-else class="example-row">
      <Button size="small" @click="dismissed = false">恢复复核提醒</Button>
    </div>
  </div>
</template>
