<script setup lang="ts" generic="T">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { sizeInPixels } from './dimensions'
import type { VirtualMasonryProps } from './types'

interface Tile<Item> {
  item: Item
  key: string | number
  index: number
  column: number
  start: number
  end: number
  size: number
}

const props = withDefaults(defineProps<VirtualMasonryProps<T>>(), {
  height: 360,
  columns: 3,
  minColumnWidth: 160,
  gap: 12,
  overscan: 160,
})
defineSlots<{
  default?: (props: { item: T; index: number; column: number }) => unknown
  empty?: () => unknown
}>()

const viewport = ref<HTMLElement | null>(null)
const width = ref(0)
const measuredHeight = ref(0)
const offset = ref(0)
const height = computed(() => sizeInPixels(props.height))
const gap = computed(() => sizeInPixels(props.gap, 0))
const minColumnWidth = computed(() => sizeInPixels(props.minColumnWidth))
const columnCount = computed(() => {
  const fit = Math.floor((width.value + gap.value) / (minColumnWidth.value + gap.value))
  return Math.max(1, Math.min(fit, props.items.length, Math.floor(sizeInPixels(props.columns))))
})
const viewportHeight = computed(() => measuredHeight.value || height.value)
const layout = computed(() => {
  const lanes: Tile<T>[][] = Array.from({ length: columnCount.value }, () => [])
  const ends = Array.from({ length: columnCount.value }, () => 0)
  let totalHeight = 0
  props.items.forEach((item, index) => {
    let column = 0
    for (let next = 1; next < ends.length; next++) {
      if (ends[next]! < ends[column]!) column = next
    }
    const start = ends[column]!
    const size = sizeInPixels(props.itemHeight(item, index))
    const end = start + size
    lanes[column]!.push({ item, key: props.itemKey(item), index, column, start, end, size })
    ends[column] = end + gap.value
    totalHeight = Math.max(totalHeight, end)
  })
  return { lanes, totalHeight }
})

function firstIntersecting(lane: readonly Tile<T>[], lower: number) {
  let low = 0
  let high = lane.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (lane[middle]!.end <= lower) low = middle + 1
    else high = middle
  }
  return low
}

const visibleTiles = computed(() => {
  const overscan = sizeInPixels(props.overscan, 0)
  const start = Math.min(offset.value, Math.max(0, layout.value.totalHeight - viewportHeight.value))
  const lower = start - overscan
  const upper = start + viewportHeight.value + overscan
  const tiles: Tile<T>[] = []
  // 按列定位范围，这样很高且起于前方的卡片也不会被漏掉。
  for (const lane of layout.value.lanes) {
    for (let index = firstIntersecting(lane, lower); index < lane.length; index++) {
      const tile = lane[index]!
      if (tile.start >= upper) break
      tiles.push(tile)
    }
  }
  return tiles.sort((left, right) => left.index - right.index)
})

const tileWidth = computed(() => `calc((100% - ${gap.value * (columnCount.value - 1)}px) / ${columnCount.value})`)
function tileInlineStart(column: number) {
  return `calc(${column / columnCount.value * 100}% + ${column * gap.value / columnCount.value}px)`
}

function syncOffset() {
  offset.value = Math.max(0, viewport.value?.scrollTop ?? 0)
}

function syncSize() {
  const element = viewport.value
  if (!element) return
  width.value = element.clientWidth
  measuredHeight.value = element.clientHeight
  syncOffset()
}

let observer: ResizeObserver | undefined
let resizeWindow: Window | null = null
onMounted(() => {
  syncSize()
  if (!viewport.value) return
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(syncSize)
    observer.observe(viewport.value)
  } else {
    resizeWindow = viewport.value.ownerDocument.defaultView
    resizeWindow?.addEventListener('resize', syncSize)
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  resizeWindow?.removeEventListener('resize', syncSize)
})

watch([() => layout.value.totalHeight, viewportHeight], () => {
  const element = viewport.value
  if (!element) return
  const max = Math.max(0, layout.value.totalHeight - viewportHeight.value)
  if (element.scrollTop > max) element.scrollTop = max
  syncOffset()
}, { flush: 'post' })
</script>

<template>
  <div
    ref="viewport"
    class="mist-virtual mist-virtual-masonry"
    :style="{ height: `${height}px` }"
    role="region"
    aria-label="虚拟瀑布流"
    tabindex="0"
    @scroll.passive="syncOffset"
  >
    <div v-if="items.length" class="mist-virtual-space" role="list" :style="{ height: `${layout.totalHeight}px` }">
      <div
        v-for="tile in visibleTiles"
        :key="tile.key"
        class="mist-virtual-masonry-tile"
        data-virtual-masonry-tile
        :data-column="tile.column"
        :aria-posinset="tile.index + 1"
        :aria-setsize="items.length"
        :style="{
          width: tileWidth,
          height: `${tile.size}px`,
          insetInlineStart: tileInlineStart(tile.column),
          transform: `translateY(${tile.start}px)`,
        }"
        role="listitem"
      >
        <slot :item="tile.item" :index="tile.index" :column="tile.column">{{ tile.item }}</slot>
      </div>
    </div>
    <div v-else class="mist-virtual-empty" role="status"><slot name="empty">暂无卡片</slot></div>
  </div>
</template>
