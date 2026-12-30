<script setup lang="ts">
import { ref } from 'vue'
import { SortableGrid } from '@mistora/ui'

const tiles = ref([
  { id: 'projects', title: '在建项目', value: '12', tone: 'blue' },
  { id: 'approvals', title: '待办审批', value: '04', tone: 'amber' },
  { id: 'reports', title: '本周报告', value: '08', tone: 'teal' },
])
</script>

<template>
  <div>
    <p class="hint">拖动卡片手柄，或点按箭头调整工作台顺序。</p>
    <SortableGrid v-model="tiles" :item-key="tile => tile.id" :item-label="tile => tile.title" :min-item-width="152">
      <template #default="{ item, index }">
        <div class="tile-meta"><i :data-tone="item.tone" aria-hidden="true" /> <span>{{ item.title }}</span><small>0{{ index + 1 }}</small></div>
        <strong class="metric">{{ item.value }}</strong>
      </template>
    </SortableGrid>
  </div>
</template>

<style scoped lang="scss">
.hint {
  margin: 0 0 10px;
  color: var(--mist-muted);
  font-size: 13px;
}

.tile-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--mist-muted);
  font-size: 13px;
}

.tile-meta small {
  margin-inline-start: auto;
  font-family: ui-monospace, monospace;
}

.tile-meta i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #5483ef;
}

.tile-meta i[data-tone="amber"] {
  background: #d69434;
}

.tile-meta i[data-tone="teal"] {
  background: #35a793;
}

.metric {
  display: block;
  margin-top: 5px;
  font-size: 29px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
</style>
