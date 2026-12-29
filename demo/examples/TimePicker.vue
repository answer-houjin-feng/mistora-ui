<script setup lang="ts">
import { ref } from 'vue'
import { TimePicker } from '@mistora/ui'

const cutoffTime = ref<string | undefined>('18:00')
</script>

<template>
  <div class="example-stack">
    <div>
      <TimePicker :value="cutoffTime" format="HH:mm" value-format="HH:mm" :minute-step="15"
        @update:value="cutoffTime = typeof $event === 'string' && $event ? $event : undefined" />
    </div>
    <span class="example-note">每日订单截单时间：{{ cutoffTime || '未设置' }}</span>
  </div>
</template>
