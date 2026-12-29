<script setup lang="ts" generic="T">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import type { SortableGridChange, SortableGridKey, SortableGridProps } from './types'

const DEFAULT_MIN_WIDTH = 180
const props = withDefaults(defineProps<SortableGridProps<T>>(), {
  minItemWidth: DEFAULT_MIN_WIDTH,
  ariaLabel: '可排序工作台',
})
const emit = defineEmits<{
  'update:modelValue': [items: T[]]
  change: [change: SortableGridChange<T>]
}>()
defineSlots<{ default?(props: { item: T; index: number; dragging: boolean }): unknown }>()

const grid = useTemplateRef<HTMLUListElement>('grid')
const instructionsId = `${useId()}-reorder`
const draggedKey = ref<SortableGridKey>()
const targetKey = ref<SortableGridKey>()
const announcement = ref('')
const tiles = computed(() => props.modelValue.map(item => {
  const key = props.itemKey(item)
  return { item, key, label: props.itemLabel?.(item) ?? String(key) }
}))
const minWidth = computed(() => Number.isFinite(props.minItemWidth)
  ? Math.max(120, props.minItemWidth)
  : DEFAULT_MIN_WIDTH)

async function move(key: SortableGridKey, to: number, control?: HTMLButtonElement) {
  const from = tiles.value.findIndex(tile => tile.key === key)
  if (props.disabled || from < 0 || to < 0 || to >= tiles.value.length || from === to) return
  const items = [...props.modelValue]
  const { item, label } = tiles.value[from]
  const restoreFocus = control && document.activeElement === control
  items.splice(from, 1)
  items.splice(to, 0, item)
  emit('update:modelValue', items)
  emit('change', { item, key, from, to, items })
  announcement.value = `${label}已移至第 ${to + 1} 项，共 ${items.length} 项。`
  if (!restoreFocus) return
  await nextTick()
  const target = control.disabled
    ? control.closest('.mist-sortable-tile')?.querySelector<HTMLButtonElement>('.mist-sortable-handle')
    : control
  target?.focus({ preventScroll: true })
}

function onHandleKeydown(event: KeyboardEvent, key: SortableGridKey, index: number) {
  const root = grid.value
  if (!root || !['Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
  event.preventDefault()
  const rtl = getComputedStyle(root).direction === 'rtl'
  const firstTop = root.firstElementChild?.getBoundingClientRect().top
  const rowBreak = Array.from(root.children).findIndex(tile => tile.getBoundingClientRect().top !== firstTop)
  const columns = rowBreak > 0 ? rowBreak : tiles.value.length
  const offsets: Record<string, number> = {
    ArrowLeft: rtl ? 1 : -1,
    ArrowRight: rtl ? -1 : 1,
    ArrowUp: -columns,
    ArrowDown: columns,
  }
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? tiles.value.length - 1 : index + offsets[event.key]
  move(key, target, event.currentTarget as HTMLButtonElement)
}

function clearDrag() {
  draggedKey.value = undefined
  targetKey.value = undefined
}

watch(() => props.disabled, disabled => {
  if (disabled) clearDrag()
})

function startDrag(event: DragEvent, key: SortableGridKey) {
  if (props.disabled || !event.dataTransfer) {
    event.preventDefault()
    return
  }
  draggedKey.value = key
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', String(key))
  const handle = event.currentTarget as HTMLElement
  const card = handle.closest<HTMLElement>('.mist-sortable-tile')
  if (card) {
    const bounds = card.getBoundingClientRect()
    event.dataTransfer.setDragImage?.(card, event.clientX - bounds.left, event.clientY - bounds.top)
  }
}

function acceptDrag(event: DragEvent, key: SortableGridKey) {
  if (props.disabled || draggedKey.value === undefined) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  targetKey.value = draggedKey.value === key ? undefined : key
}

function drop(event: DragEvent, key: SortableGridKey) {
  const source = draggedKey.value
  if (source === undefined) return
  event.preventDefault()
  clearDrag()
  move(source, tiles.value.findIndex(tile => tile.key === key))
}
</script>

<template>
  <div class="mist-sortable">
    <span :id="instructionsId" class="mist-interaction-sr-only">在拖动手柄上使用方向键移动，使用 Home 或 End 移至首尾。</span>
    <ul
      ref="grid"
      class="mist-sortable-grid"
      role="list"
      :aria-label="ariaLabel"
      :style="{ '--mist-sortable-min': `${minWidth}px` }"
      @dragleave="!grid?.contains($event.relatedTarget as Node | null) && (targetKey = undefined)"
    >
      <li
        v-for="(tile, index) in tiles"
        :key="tile.key"
        class="mist-sortable-tile"
        :data-dragging="draggedKey === tile.key || undefined"
        :data-target="targetKey === tile.key || undefined"
        @dragover="acceptDrag($event, tile.key)"
        @drop="drop($event, tile.key)"
      >
        <div class="mist-sortable-toolbar">
          <button
            type="button"
            class="mist-sortable-handle"
            :aria-label="`拖动排序：${tile.label}`"
            :aria-describedby="instructionsId"
            :disabled="disabled || tiles.length < 2"
            :draggable="!disabled && tiles.length > 1"
            @keydown="onHandleKeydown($event, tile.key, index)"
            @dragstart="startDrag($event, tile.key)"
            @dragend="clearDrag"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <circle cx="6" cy="4" r="1" /><circle cx="10" cy="4" r="1" />
              <circle cx="6" cy="8" r="1" /><circle cx="10" cy="8" r="1" />
              <circle cx="6" cy="12" r="1" /><circle cx="10" cy="12" r="1" />
            </svg>
          </button>
          <div class="mist-sortable-steps">
            <button type="button" :disabled="disabled || index === 0" :aria-label="`前移：${tile.label}`" @click="move(tile.key, index - 1, $event.currentTarget as HTMLButtonElement)">
              <span aria-hidden="true">‹</span>
            </button>
            <button type="button" :disabled="disabled || index === tiles.length - 1" :aria-label="`后移：${tile.label}`" @click="move(tile.key, index + 1, $event.currentTarget as HTMLButtonElement)">
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
        <div class="mist-sortable-content">
          <slot :item="tile.item" :index="index" :dragging="draggedKey === tile.key">{{ tile.label }}</slot>
        </div>
      </li>
    </ul>
    <span class="mist-interaction-sr-only" role="status">{{ announcement }}</span>
  </div>
</template>
