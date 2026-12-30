<script setup lang="ts" generic="T">
import { computed, ref } from 'vue'
import { sizeInPixels } from './performance/dimensions'
import type { VirtualColumn, VirtualTableProps } from './types'
import { readField, useFixedRows } from './virtual'

const props = withDefaults(defineProps<VirtualTableProps<T>>(), {
  height: 416,
  rowHeight: 48,
  overscan: 6,
})
defineSlots<{
  bodyCell?: (props: { column: VirtualColumn; record: T; text: unknown; index: number }) => unknown
  empty?: () => unknown
}>()

const HEADER_HEIGHT = 44
const MIN_COLUMN_WIDTH = 120
const headViewport = ref<HTMLElement | null>(null)
const scrollElement = ref<HTMLElement | null>(null)
const { rows, totalSize, scrollToIndex } = useFixedRows({
  items: () => props.dataSource,
  rowHeight: () => sizeInPixels(props.rowHeight),
  overscan: () => sizeInPixels(props.overscan, 0),
  key: () => props.rowKey,
  scrollElement,
})
const tableStyle = computed(() => ({
  height: `${sizeInPixels(props.height)}px`,
  '--mist-table-columns': props.columns.map(({ width }) =>
    width && width > 0 ? `${width}px` : `minmax(${MIN_COLUMN_WIDTH}px, 1fr)`,
  ).join(' ') || '1fr',
  '--mist-table-min-width': `${props.columns.reduce((sum, { width }) => sum + (width && width > 0 ? width : MIN_COLUMN_WIDTH), 0)}px`,
}))
const tableRows = computed(() => rows.value.flatMap((row) => {
  if (row.index >= props.dataSource.length) return []
  return [{ ...row, record: props.dataSource[row.index]! }]
}))
const label = (text: unknown) => text == null ? '—' : String(text)

function syncHeadScroll() {
  const head = headViewport.value
  const body = scrollElement.value
  if (head && body && head.scrollLeft !== body.scrollLeft) {
    head.scrollLeft = body.scrollLeft
  }
}

defineExpose({ scrollToIndex })
</script>

<template>
  <div class="mist-virtual mist-virtual-table" role="table" aria-label="虚拟表格" :aria-rowcount="dataSource.length + 1" :aria-colcount="columns.length" :style="tableStyle">
    <div class="mist-virtual-table-head-frame" role="rowgroup" :style="{ height: `${HEADER_HEIGHT}px` }">
      <div ref="headViewport" class="mist-virtual-table-head-viewport">
        <div class="mist-virtual-table-head mist-virtual-table-track" role="row" aria-rowindex="1">
          <div v-for="column in columns" :key="column.key ?? column.dataIndex" role="columnheader" :style="{ textAlign: column.align }">{{ column.title }}</div>
        </div>
      </div>
    </div>
    <div ref="scrollElement" class="mist-virtual-table-body" role="rowgroup" tabindex="0" @scroll.passive="syncHeadScroll">
      <div v-if="dataSource.length" class="mist-virtual-space mist-virtual-table-track" :style="{ height: `${totalSize}px` }">
        <div
          v-for="row in tableRows"
          :key="row.key"
          class="mist-virtual-row mist-virtual-table-row"
          data-virtual-row
          role="row"
          :aria-rowindex="row.index + 2"
          :style="{ height: `${row.size}px`, transform: `translateY(${row.start}px)` }"
        >
          <div
            v-for="column in columns"
            :key="column.key ?? column.dataIndex"
            role="cell"
            :style="{ textAlign: column.align }"
          >
            <slot name="bodyCell" :column="column" :record="row.record" :text="readField(row.record, column.dataIndex)" :index="row.index">
              {{ label(readField(row.record, column.dataIndex)) }}
            </slot>
          </div>
        </div>
      </div>
      <div v-else class="mist-virtual-empty mist-virtual-table-track" role="row"><div role="cell" :aria-colspan="columns.length"><slot name="empty">暂无数据</slot></div></div>
    </div>
  </div>
</template>
