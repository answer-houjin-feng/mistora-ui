<script setup lang="ts">
import { computed, nextTick, useTemplateRef } from 'vue'
import type { GlassNavItem, GlassNavProps, GlassNavValue } from './types'

const props = withDefaults(defineProps<GlassNavProps>(), { ariaLabel: '视图导航' })
const emit = defineEmits<{
  'update:value': [value: GlassNavValue]
  change: [item: GlassNavItem]
}>()
defineSlots<{ item?(props: { item: GlassNavItem; selected: boolean }): unknown }>()

const surface = useTemplateRef<HTMLElement>('surface')
const enabled = computed(() => props.disabled ? [] : props.items.filter(item => !item.disabled))
const tabStop = computed(() => enabled.value.find(item => item.value === props.value) ?? enabled.value[0])

function select(item: GlassNavItem) {
  if (props.disabled || item.disabled || item.value === props.value) return
  emit('update:value', item.value)
  emit('change', item)
}

async function onKeydown(event: KeyboardEvent, item: GlassNavItem) {
  const items = enabled.value
  const index = items.indexOf(item)
  if (index < 0) return

  const rtl = surface.value && getComputedStyle(surface.value).direction === 'rtl'
  let target: number
  switch (event.key) {
    case 'Home': target = 0; break
    case 'End': target = items.length - 1; break
    case 'ArrowLeft': target = index + (rtl ? 1 : -1); break
    case 'ArrowRight': target = index + (rtl ? -1 : 1); break
    case 'ArrowUp': target = index - 1; break
    case 'ArrowDown': target = index + 1; break
    default: return
  }
  event.preventDefault()
  const nextItem = items[(target + items.length) % items.length]
  select(nextItem)
  await nextTick()
  const nextIndex = props.items.findIndex(candidate => candidate.value === nextItem.value)
  surface.value?.querySelectorAll('button')[nextIndex]?.focus()
}
</script>

<template>
  <div ref="surface" class="mist-glass-nav" role="radiogroup" :aria-label="ariaLabel" :aria-disabled="disabled || undefined">
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      class="mist-glass-nav-item"
      role="radio"
      :aria-label="item.label"
      :aria-checked="item.value === value"
      :disabled="disabled || item.disabled"
      :tabindex="tabStop?.value === item.value ? 0 : -1"
      @click="select(item)"
      @keydown="onKeydown($event, item)"
    >
      <slot name="item" :item="item" :selected="item.value === value">{{ item.label }}</slot>
    </button>
  </div>
</template>
