<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useFixedRows } from '../virtual'
import { sizeInPixels } from './dimensions'
import type { VirtualSelectOption, VirtualSelectProps, VirtualSelectValue } from './types'

const props = withDefaults(defineProps<VirtualSelectProps>(), {
  placeholder: '请选择或搜索',
  ariaLabel: '选择选项',
  listHeight: 240,
  rowHeight: 36,
  overscan: 5,
})
const value = defineModel<VirtualSelectValue | null>('value', { default: null })
const emit = defineEmits<{ change: [value: VirtualSelectValue, option: VirtualSelectOption] }>()
defineSlots<{
  option?: (props: { option: VirtualSelectOption; selected: boolean; active: boolean }) => unknown
  empty?: (props: { query: string }) => unknown
}>()

const listId = `${useId()}-listbox`
const input = ref<HTMLInputElement | null>(null)
const viewport = ref<HTMLElement | null>(null)
const open = ref(false)
const query = ref('')
const activeIndex = ref(-1)
const selected = computed(() => props.options.find((option) => option.value === value.value))
const normalizedQuery = computed(() => query.value.trim().toLowerCase())
const filtered = computed(() => {
  const term = normalizedQuery.value
  return term ? props.options.filter((option) => option.label.toLowerCase().includes(term)) : props.options
})
const inputText = computed({
  get: () => open.value ? query.value : selected.value?.label ?? '',
  set: (text: string) => {
    if (!open.value) show()
    if (open.value) query.value = text
  },
})
const { rows, rowHeight, totalSize, scrollToIndex } = useFixedRows({
  items: () => filtered.value,
  rowHeight: () => sizeInPixels(props.rowHeight),
  overscan: () => sizeInPixels(props.overscan, 0),
  key: () => (option) => option.value,
  scrollElement: viewport,
})
const mountedRows = computed(() => rows.value.flatMap((row) => {
  const option = filtered.value[row.index]
  return option ? [{ ...row, option }] : []
}))
const optionId = (index: number) => `${listId}-${index}`
const activeDescendant = computed(() => open.value && mountedRows.value.some((row) => row.index === activeIndex.value)
  ? optionId(activeIndex.value)
  : undefined)
const panelHeight = computed(() => Math.min(sizeInPixels(props.listHeight), filtered.value.length * rowHeight.value || rowHeight.value * 2))

function findEnabled(start: number, step: 1 | -1) {
  const options = filtered.value
  for (let index = start; index >= 0 && index < options.length; index += step) {
    if (!options[index]?.disabled) return index
  }
  return -1
}

function show(fromEnd = false) {
  if (props.disabled || open.value) return
  open.value = true
  const index = filtered.value.findIndex((option) => option.value === value.value && !option.disabled)
  activeIndex.value = index >= 0
    ? index
    : fromEnd ? findEnabled(filtered.value.length - 1, -1) : findEnabled(0, 1)
}

function close() {
  open.value = false
  query.value = ''
  activeIndex.value = -1
}

function toggle() {
  if (open.value) {
    input.value?.focus({ preventScroll: true })
    close()
    return
  }
  show()
  input.value?.focus()
}

function choose(option: VirtualSelectOption) {
  if (props.disabled || option.disabled) return
  value.value = option.value
  emit('change', option.value, option)
  input.value?.focus({ preventScroll: true })
  close()
}

function onFocusOut(event: FocusEvent) {
  const { currentTarget, relatedTarget } = event
  if (currentTarget instanceof HTMLElement && relatedTarget instanceof Node && currentTarget.contains(relatedTarget)) return
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled || event.isComposing) return
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp': {
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (!open.value) show(step === -1)
      else {
        const start = activeIndex.value < 0 && step === -1 ? filtered.value.length - 1 : activeIndex.value + step
        const index = findEnabled(start, step)
        if (index !== -1) {
          activeIndex.value = index
          scrollToIndex(index)
        }
      }
      break
    }
    case 'Enter': {
      if (!open.value) return
      const option = filtered.value[activeIndex.value]
      if (option) choose(option)
      break
    }
    case 'Escape':
      if (!open.value) return
      input.value?.focus({ preventScroll: true })
      close()
      event.stopPropagation()
      break
    case 'Tab': close(); return
    default: return
  }
  event.preventDefault()
}

watch(filtered, () => {
  if (!open.value) return
  if (viewport.value) viewport.value.scrollTop = 0
  activeIndex.value = findEnabled(0, 1)
})
watch([open, filtered], async () => {
  // 打开及筛选后，等滚动容器和新虚拟范围一起更新。
  await nextTick()
  if (open.value && activeIndex.value >= 0) scrollToIndex(activeIndex.value)
}, { flush: 'post' })
watch(() => props.disabled, (disabled) => { if (disabled) close() })
</script>

<template>
  <div class="mist-virtual-select" @focusout="onFocusOut" @keydown="onKeydown">
    <div class="mist-virtual-select-field" :data-open="open" :data-disabled="disabled">
      <input
        ref="input"
        v-model="inputText"
        class="mist-virtual-select-input"
        role="combobox"
        type="text"
        autocomplete="off"
        aria-autocomplete="list"
        :aria-label="ariaLabel"
        :aria-expanded="open"
        :aria-controls="open ? listId : undefined"
        :aria-activedescendant="activeDescendant"
        :placeholder="open && selected ? selected.label : placeholder"
        :disabled="disabled"
        @focus="show()"
        @click="show()"
      />
      <button
        class="mist-virtual-select-toggle"
        type="button"
        tabindex="-1"
        :aria-label="open ? '关闭选项' : '展开选项'"
        :disabled="disabled"
        @mousedown.prevent
        @click="toggle"
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </button>
    </div>
    <div
      v-if="open"
      ref="viewport"
      class="mist-virtual mist-virtual-select-panel"
      tabindex="-1"
      :style="{ height: `${panelHeight}px` }"
    >
      <div
        :id="listId"
        class="mist-virtual-space"
        role="listbox"
        :aria-label="ariaLabel"
        :style="{ height: `${filtered.length ? totalSize : 0}px` }"
      >
        <div
          v-for="{ key, index, size, start, option } in mountedRows"
          :id="optionId(index)"
          :key="key"
          class="mist-virtual-row mist-virtual-select-option"
          data-virtual-select-option
          :data-active="activeIndex === index"
          :style="{ height: `${size}px`, transform: `translateY(${start}px)` }"
          role="option"
          :aria-selected="value === option.value"
          :aria-disabled="option.disabled || undefined"
          :aria-posinset="index + 1"
          :aria-setsize="filtered.length"
          @mousedown.prevent
          @mousemove="!option.disabled && (activeIndex = index)"
          @click="choose(option)"
        >
          <div class="mist-virtual-select-label">
            <slot name="option" :option="option" :selected="value === option.value" :active="activeIndex === index">{{ option.label }}</slot>
          </div>
        </div>
      </div>
      <div v-if="!filtered.length" class="mist-virtual-empty mist-virtual-select-empty" role="status" @mousedown.prevent>
        <slot name="empty" :query="query">{{ normalizedQuery ? '没有匹配的选项' : '暂无选项' }}</slot>
      </div>
    </div>
  </div>
</template>
