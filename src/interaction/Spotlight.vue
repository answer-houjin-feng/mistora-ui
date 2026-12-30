<script setup lang="ts">
import { Modal } from 'ant-design-vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import type { SpotlightCommand, SpotlightProps } from './types'

const props = withDefaults(defineProps<SpotlightProps>(), {
  title: '快捷指令',
  placeholder: '搜索指令…',
})
const emit = defineEmits<{
  'update:open': [open: boolean]
  select: [command: SpotlightCommand]
}>()
defineSlots<{
  command?(props: { command: SpotlightCommand; active: boolean }): unknown
  empty?(): unknown
}>()

const anchor = useTemplateRef<HTMLElement>('anchor')
const search = useTemplateRef<HTMLInputElement>('search')
const portal = shallowRef<HTMLElement>()
const query = ref('')
const activeId = ref<string>()
const listId = `${useId()}-commands`
let returnFocus: HTMLElement | null = null

const normalize = (text: string) => text.normalize('NFKC').toLowerCase()
const indexedCommands = computed(() => props.commands.map(command => ({
  command,
  text: normalize([command.label, command.description, command.group, ...(command.keywords ?? [])].join(' ')),
})))
const matches = computed(() => {
  const raw = props.maxResults
  if (raw != null && Number.isFinite(raw) && Math.floor(raw) <= 0) return []
  const limit = raw == null || !Number.isFinite(raw) ? Number.POSITIVE_INFINITY : Math.floor(raw)
  const words = normalize(query.value).trim().split(/\s+/).filter(Boolean)
  const found: SpotlightCommand[] = []
  for (const { command, text } of indexedCommands.value) {
    if (!words.every(word => text.includes(word))) continue
    found.push(command)
    if (found.length >= limit) break
  }
  return found
})
const available = computed(() => matches.value.filter(command => !command.disabled))
const optionId = (id: string) => `${listId}-${encodeURIComponent(id)}`

watch(available, commands => {
  if (!commands.some(command => command.id === activeId.value)) activeId.value = commands[0]?.id
}, { immediate: true })

function rememberFocus() {
  const focused = document.activeElement
  if (!returnFocus && focused instanceof HTMLElement && focused !== document.body) returnFocus = focused
}

function restoreFocus() {
  const target = returnFocus
  returnFocus = null
  if (target?.isConnected) target.focus({ preventScroll: true })
}

onMounted(() => {
  // Keep the portal inside the nearest theme provider to inherit live CSS variables.
  portal.value = anchor.value?.closest<HTMLElement>('.mist-root') ?? document.body
  if (props.open) rememberFocus()
})
onBeforeUnmount(restoreFocus)

watch(() => props.open, async open => {
  if (!portal.value || !open) return
  rememberFocus()
  query.value = ''
  activeId.value = available.value[0]?.id
  await nextTick()
  if (props.open) search.value?.focus({ preventScroll: true })
}, { flush: 'sync' })

watch(() => props.open, open => {
  if (!open) restoreFocus()
}, { flush: 'post' })

watch(search, input => {
  if (props.open) input?.focus({ preventScroll: true })
})

function close() {
  emit('update:open', false)
}

function select(command: SpotlightCommand) {
  if (command.disabled) return
  emit('select', command)
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) {
    event.stopPropagation()
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    close()
    return
  }
  const commands = available.value
  const index = commands.findIndex(command => command.id === activeId.value)
  if (event.key === 'Enter' && index >= 0) {
    event.preventDefault()
    select(commands[index])
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  if (!commands.length) return
  const target = index < 0
    ? (event.key === 'ArrowDown' ? 0 : commands.length - 1)
    : (index + (event.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length
  activeId.value = commands[target].id
  document.getElementById(optionId(commands[target].id))?.scrollIntoView?.({ block: 'nearest' })
}
</script>

<template>
  <span ref="anchor" hidden aria-hidden="true" />
  <Modal
    v-if="portal"
    :open="open"
    :title="title"
    :get-container="portal"
    :footer="null"
    :width="640"
    :focus-trigger-after-close="false"
    :wrap-props="{ 'aria-modal': open || undefined, inert: !open || undefined }"
    wrap-class-name="mist-spotlight"
    destroy-on-close
    @cancel="close"
  >
    <div class="mist-spotlight-search">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4 4" />
      </svg>
      <input
        ref="search"
        v-model="query"
        type="text"
        role="combobox"
        aria-label="搜索指令"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="listId"
        :aria-activedescendant="activeId !== undefined && available.some(command => command.id === activeId) ? optionId(activeId) : undefined"
        :placeholder="placeholder"
        autocomplete="off"
        @keydown="onKeydown"
      >
    </div>
    <ul :id="listId" class="mist-spotlight-list" role="listbox" :aria-label="title">
      <li
        v-for="command in matches"
        :id="optionId(command.id)"
        :key="command.id"
        class="mist-spotlight-option"
        role="option"
        :aria-label="[command.label, command.description, command.shortcut].filter(Boolean).join('，')"
        :aria-selected="command.id === activeId"
        :aria-disabled="command.disabled || undefined"
        @mousemove="!command.disabled && (activeId = command.id)"
        @mousedown.prevent
        @click="select(command)"
      >
        <slot name="command" :command="command" :active="command.id === activeId">
          <span class="mist-spotlight-command">
            <span>{{ command.label }}</span>
            <small v-if="command.description">{{ command.description }}</small>
          </span>
          <kbd v-if="command.shortcut">{{ command.shortcut }}</kbd>
        </slot>
      </li>
    </ul>
    <div v-if="!matches.length" class="mist-spotlight-empty" role="status">
      <slot name="empty">未找到相关指令。试试其他关键词。</slot>
    </div>
    <div class="mist-spotlight-hints">
      <span><kbd>↑</kbd> <kbd>↓</kbd> 导航</span><span><kbd>↵</kbd> 执行</span><span><kbd>Esc</kbd> 关闭</span>
    </div>
  </Modal>
</template>
