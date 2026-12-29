<script setup lang="ts">
import { ref } from 'vue'
import { Badge, Button } from '@mistora/ui'

const unread = ref(128)
</script>

<template>
  <div class="example-row">
    <Badge :count="unread" :overflow-count="99" show-zero>
      <Button :disabled="unread === 0" @click="unread = 0">将告警标为已读</Button>
    </Badge>
  </div>
</template>
