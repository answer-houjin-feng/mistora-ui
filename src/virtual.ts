import { computed, nextTick, watch } from 'vue'
import type { Ref } from 'vue'
import { useVirtualizer } from '@tanstack/vue-virtual'
import type { MistRowKey } from './types'

export function readField(record: unknown, field: string): unknown {
  return typeof record === 'object' && record !== null
    ? (record as Record<string, unknown>)[field]
    : undefined
}

export function useFixedRows<T>(options: {
  items: () => readonly T[]
  rowHeight: () => number
  overscan: () => number
  key: () => MistRowKey<T> | undefined
  scrollElement: Ref<HTMLElement | null>
}) {
  const rowHeight = computed(() => Math.max(1, Math.round(options.rowHeight()) || 1))
  const virtualizer = useVirtualizer<HTMLElement, HTMLElement, number | string>(computed(() => {
    const items = options.items()
    const key = options.key()
    const size = rowHeight.value
    return {
      count: items.length,
      getScrollElement: () => options.scrollElement.value,
      estimateSize: () => size,
      overscan: Math.max(0, Math.floor(options.overscan()) || 0),
      getItemKey: (index: number) => {
        const record = items[index]
        const value = typeof key === 'function'
          ? key(record as T, index)
          : key ? readField(record, key) : undefined
        return typeof value === 'number' || typeof value === 'string' ? value : index
      },
    }
  }))

  watch(rowHeight, () => virtualizer.value.measure())
  watch(() => options.items().length, async () => {
    await nextTick()
    const element = options.scrollElement.value
    if (!element) return
    const maxOffset = Math.max(0, virtualizer.value.getTotalSize() - element.clientHeight)
    if (element.scrollTop > maxOffset) element.scrollTop = maxOffset
  })

  return {
    rowHeight,
    rows: computed(() => virtualizer.value.getVirtualItems()),
    totalSize: computed(() => virtualizer.value.getTotalSize()),
    scrollToIndex: (index: number) => virtualizer.value.scrollToIndex(index),
  }
}
