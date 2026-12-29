<script setup lang="ts">
import { ref } from 'vue'
import { RangePicker } from '@mistora/ui'

const range = ref<[string, string] | undefined>(['2026-12-01', '2026-12-28'])

function updateRange(value: unknown) {
  const [start, end] = Array.isArray(value) ? value : []
  range.value = typeof start === 'string' && start && typeof end === 'string' && end
    ? [start, end]
    : undefined
}
</script>

<template>
  <div class="example-stack">
    <div>
      <RangePicker :value="range" value-format="YYYY-MM-DD" :placeholder="['入库起始日', '入库截止日']"
        @update:value="updateRange" />
    </div>
    <span class="example-note">统计区间：{{ range?.join(' 至 ') || '全部入库日期' }}</span>
  </div>
</template>
