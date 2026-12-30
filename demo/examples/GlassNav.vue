<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassNav } from '@mistora/ui'

const views = [
  { value: 'overview', label: '总览', mark: '◈', amount: '384', caption: '本周工作区访问' },
  { value: 'projects', label: '项目', mark: '▤', amount: '12', caption: '进行中的项目' },
  { value: 'activity', label: '动态', mark: '◷', amount: '27', caption: '今日团队动态' },
  { value: 'archive', label: '归档', mark: '□', disabled: true },
]
const view = ref('overview')
const current = computed(() => views.find(item => item.value === view.value))
</script>

<template>
  <div class="workspace">
    <GlassNav v-model:value="view" aria-label="工作区视图" :items="views">
      <template #item="{ item }"><span aria-hidden="true">{{ views.find(view => view.value === item.value)?.mark }}</span>{{ item.label }}</template>
    </GlassNav>
    <div class="summary">
      <strong>{{ current?.amount }}</strong><span>{{ current?.caption }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.workspace {
  display: grid;
  justify-items: start;
  gap: 16px;
}

.summary {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  padding: 13px 18px;
  align-self: stretch;
  border: 1px solid var(--mist-border);
  border-radius: 14px;
  background: var(--mist-surface);
}

.summary strong {
  font-size: 28px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.summary span {
  color: var(--mist-muted);
  font-size: 13px;
}
</style>
