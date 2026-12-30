<script setup lang="ts" generic="T">
import { ref } from 'vue'
import { sizeInPixels } from './performance/dimensions'
import type { VirtualListProps } from './types'
import { useFixedRows } from './virtual'

const props = withDefaults(defineProps<VirtualListProps<T>>(), {
  height: 320,
  rowHeight: 48,
  overscan: 6,
})
defineSlots<{
  default?: (props: { item: T; index: number }) => unknown
  empty?: () => unknown
}>()

const scrollElement = ref<HTMLElement | null>(null)
const { rows, totalSize, scrollToIndex } = useFixedRows({
  items: () => props.items,
  rowHeight: () => sizeInPixels(props.rowHeight),
  overscan: () => sizeInPixels(props.overscan, 0),
  key: () => props.itemKey,
  scrollElement,
})

defineExpose({ scrollToIndex })
</script>

<template>
  <div ref="scrollElement" class="mist-virtual mist-virtual-list" :style="{ height: `${sizeInPixels(height)}px` }" tabindex="0" role="region" aria-label="虚拟列表">
    <div v-if="items.length" class="mist-virtual-space" role="list" :style="{ height: `${totalSize}px` }">
      <div
        v-for="row in rows"
        :key="row.key"
        class="mist-virtual-row"
        data-virtual-row
        role="listitem"
        :aria-posinset="row.index + 1"
        :aria-setsize="items.length"
        :style="{ height: `${row.size}px`, transform: `translateY(${row.start}px)` }"
      >
        <slot :item="items[row.index]!" :index="row.index">{{ items[row.index] }}</slot>
      </div>
    </div>
    <div v-else class="mist-virtual-empty"><slot name="empty">暂无数据</slot></div>
  </div>
</template>
