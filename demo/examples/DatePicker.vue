<script setup lang="ts">
import { ref } from 'vue'
import { DatePicker } from '@mistora/ui'

const day = ref<string | undefined>('2026-12-28')
</script>

<template>
  <div class="example-stack">
    <div>
      <DatePicker :value="day" format="YYYY/MM/DD" value-format="YYYY-MM-DD" placeholder="选择盘点日期"
        @update:value="day = typeof $event === 'string' && $event ? $event : undefined" />
    </div>
    <span class="example-note">盘点日期：{{ day || '未安排' }}</span>
  </div>
</template>
