<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useFixedRows } from '../virtual'
import { sizeInPixels } from './dimensions'
import type { VirtualTreeKey, VirtualTreeNode, VirtualTreeProps } from './types'

interface TreeRow {
  node: VirtualTreeNode
  parentKey?: VirtualTreeKey
  level: number
  position: number
  setSize: number
  branch: boolean
}

interface TreeFrame {
  nodes: readonly VirtualTreeNode[]
  index: number
  level: number
  parentKey?: VirtualTreeKey
}

const props = withDefaults(defineProps<VirtualTreeProps>(), {
  height: 320,
  rowHeight: 36,
  overscan: 6,
  indent: 18,
})
const expandedKeys = defineModel<readonly VirtualTreeKey[]>('expandedKeys', { default: () => [] })
const selectedKey = defineModel<VirtualTreeKey | null>('selectedKey', { default: null })
const emit = defineEmits<{
  expand: [node: VirtualTreeNode, expanded: boolean]
  select: [node: VirtualTreeNode]
}>()
defineSlots<{
  default?: (props: { node: VirtualTreeNode; level: number; expanded: boolean; selected: boolean }) => unknown
  empty?: () => unknown
}>()

const treeId = useId()
const viewport = ref<HTMLElement | null>(null)
const activeKey = ref<VirtualTreeKey>()
const expanded = computed(() => new Set(expandedKeys.value))
const visible = computed(() => {
  const items: TreeRow[] = []
  const indexes = new Map<VirtualTreeKey, number>()
  const stack: TreeFrame[] = [{ nodes: props.nodes, index: 0, level: 1 }]
  // 只遍历展开的分支，不预处理折叠子树；迭代避免深层树的调用栈限制。
  while (stack.length > 0) {
    const frame = stack[stack.length - 1]!
    const node = frame.nodes[frame.index]
    if (!node) {
      stack.pop()
      continue
    }
    const position = ++frame.index
    const branch = Boolean(node.children?.length)
    indexes.set(node.key, items.length)
    items.push({ node, parentKey: frame.parentKey, level: frame.level, position, setSize: frame.nodes.length, branch })
    if (node.children?.length && expanded.value.has(node.key)) {
      stack.push({ nodes: node.children, index: 0, level: frame.level + 1, parentKey: node.key })
    }
  }
  return { items, indexes }
})

const { rows, totalSize, scrollToIndex } = useFixedRows({
  items: () => visible.value.items,
  rowHeight: () => sizeInPixels(props.rowHeight),
  overscan: () => sizeInPixels(props.overscan, 0),
  key: () => (row) => row.node.key,
  scrollElement: viewport,
})
const mountedRows = computed(() => rows.value.flatMap((row) => {
  const entry = visible.value.items[row.index]
  return entry ? [{ ...row, entry }] : []
}))
const activeIndex = computed(() => activeKey.value === undefined ? undefined : visible.value.indexes.get(activeKey.value))
const rowId = (index: number) => `${treeId}-row-${index}`
const activeDescendant = computed(() => {
  const index = activeIndex.value
  return index !== undefined && mountedRows.value.some((row) => row.index === index) ? rowId(index) : undefined
})

function activate(index: number, scroll = true) {
  const entry = visible.value.items[index]
  if (!entry) return
  activeKey.value = entry.node.key
  if (scroll) scrollToIndex(index)
}

function focusFirst() {
  if (activeIndex.value !== undefined) return
  const selectedIndex = selectedKey.value === null ? undefined : visible.value.indexes.get(selectedKey.value)
  activate(selectedIndex ?? 0)
}

watch(visible, (next, previous) => {
  if (activeKey.value === undefined || next.indexes.has(activeKey.value)) return
  let key: VirtualTreeKey | undefined = activeKey.value
  while (key !== undefined && !next.indexes.has(key)) {
    const oldIndex: number | undefined = previous.indexes.get(key)
    key = oldIndex === undefined ? undefined : previous.items[oldIndex]?.parentKey
  }
  if (key !== undefined) {
    activate(next.indexes.get(key)!)
    return
  }
  activeKey.value = undefined
  if (viewport.value === viewport.value?.ownerDocument.activeElement) focusFirst()
}, { flush: 'post' })

function toggle(row: TreeRow) {
  if (!row.branch) return
  const keys = new Set(expanded.value)
  const isExpanded = !keys.delete(row.node.key)
  if (isExpanded) keys.add(row.node.key)
  expandedKeys.value = [...keys]
  emit('expand', row.node, isExpanded)
}

function select(row: TreeRow) {
  if (row.node.disabled) return
  selectedKey.value = row.node.key
  emit('select', row.node)
}

function clickRow(index: number, row: TreeRow, expand = false) {
  activate(index, false)
  viewport.value?.focus({ preventScroll: true })
  if (expand) toggle(row)
  else select(row)
}

function onKeydown(event: KeyboardEvent) {
  if (event.target !== viewport.value) return
  const { items, indexes } = visible.value
  if (items.length === 0) return
  const index = activeIndex.value ?? 0
  const row = items[index]!
  switch (event.key) {
    case 'ArrowDown': activate(Math.min(index + 1, items.length - 1)); break
    case 'ArrowUp': activate(Math.max(0, index - 1)); break
    case 'Home': activate(0); break
    case 'End': activate(items.length - 1); break
    case 'ArrowRight':
      if (row.branch && !expanded.value.has(row.node.key)) toggle(row)
      else if (row.branch) activate(index + 1)
      break
    case 'ArrowLeft': {
      if (row.branch && expanded.value.has(row.node.key)) toggle(row)
      else if (row.parentKey !== undefined) activate(indexes.get(row.parentKey)!)
      break
    }
    case 'Enter':
    case ' ': select(row); break
    default: return
  }
  event.preventDefault()
}
</script>

<template>
  <div
    ref="viewport"
    class="mist-virtual mist-virtual-tree"
    :style="{ height: `${sizeInPixels(height)}px` }"
    tabindex="0"
    role="tree"
    aria-label="虚拟树"
    :aria-activedescendant="activeDescendant"
    @focus="focusFirst"
    @keydown="onKeydown"
  >
    <div v-if="visible.items.length" class="mist-virtual-space" role="presentation" :style="{ height: `${totalSize}px` }">
      <div
        v-for="{ key, index, size, start, entry } in mountedRows"
        :id="rowId(index)"
        :key="key"
        class="mist-virtual-row mist-virtual-tree-row"
        data-virtual-tree-row
        :data-active="activeKey === entry.node.key"
        :style="{
          height: `${size}px`,
          transform: `translateY(${start}px)`,
          '--mist-tree-indent': `${(entry.level - 1) * sizeInPixels(indent, 0)}px`,
        }"
        role="treeitem"
        :aria-level="entry.level"
        :aria-posinset="entry.position"
        :aria-setsize="entry.setSize"
        :aria-expanded="entry.branch ? expanded.has(entry.node.key) : undefined"
        :aria-selected="selectedKey === entry.node.key"
        :aria-disabled="entry.node.disabled || undefined"
        @click="clickRow(index, entry)"
      >
        <span v-if="entry.branch" class="mist-virtual-tree-toggle" aria-hidden="true" @click.stop="clickRow(index, entry, true)">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>
        </span>
        <span v-else class="mist-virtual-tree-toggle" aria-hidden="true" />
        <span class="mist-virtual-tree-label">
          <slot
            :node="entry.node"
            :level="entry.level"
            :expanded="expanded.has(entry.node.key)"
            :selected="selectedKey === entry.node.key"
          >{{ entry.node.label }}</slot>
        </span>
      </div>
    </div>
    <div v-else class="mist-virtual-empty" role="status"><slot name="empty">暂无节点</slot></div>
  </div>
</template>
