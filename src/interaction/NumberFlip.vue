<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import type { NumberFlipProps } from './types'

interface Glyph {
  key: string
  text: string
  digit: boolean
}

interface Column extends Glyph {
  previous?: string
  moving?: boolean
}

const DEFAULT_DURATION = 360
const props = withDefaults(defineProps<NumberFlipProps>(), {
  locale: 'zh-CN',
  duration: DEFAULT_DURATION,
})
const formatter = computed(() => new Intl.NumberFormat(props.locale, props.format))
const duration = computed(() => Number.isFinite(props.duration) ? Math.max(0, props.duration) : DEFAULT_DURATION)
const transition = shallowRef<{ from: number; to: number; id: number }>()

// Count integer positions from the decimal point, unaffected by grouping or digit growth.
function glyphs(value: number): Glyph[] {
  const parts = formatter.value.formatToParts(value)
  let integer = parts.reduce((count, part) => count + (part.type === 'integer' ? Array.from(part.value).length : 0), 0)
  let fraction = 0
  const occurrences = new Map<Intl.NumberFormatPartTypes, number>()
  return parts.flatMap<Glyph>(({ type, value: text }) => {
    if (type === 'integer') return Array.from(text, digit => ({ key: `integer-${--integer}`, text: digit, digit: true }))
    if (type === 'fraction') return Array.from(text, digit => ({ key: `fraction-${fraction++}`, text: digit, digit: true }))
    if (type === 'group') return [{ key: `group-${integer}`, text, digit: false }]
    const occurrence = occurrences.get(type) ?? 0
    occurrences.set(type, occurrence + 1)
    return [{ key: `${type}-${occurrence}`, text, digit: false }]
  })
}

watch(() => [props.value, formatter.value] as const, ([value, nextFormat], [previous, previousFormat]) => {
  if (nextFormat !== previousFormat || !Number.isFinite(value) || !Number.isFinite(previous)) {
    transition.value = undefined
    return
  }
  if (!Object.is(previous, value)) transition.value = { from: previous, to: value, id: (transition.value?.id ?? 0) + 1 }
})

const columns = computed<Column[]>(() => {
  const motion = transition.value
  const incoming = glyphs(props.value)
  if (!motion || duration.value === 0) return incoming
  const outgoing = new Map(glyphs(motion.from).filter(glyph => glyph.digit).map(glyph => [glyph.key, glyph.text]))
  return incoming.map(glyph => {
    if (!glyph.digit || outgoing.get(glyph.key) === glyph.text) return glyph
    return { ...glyph, key: `${glyph.key}-${motion.id}`, previous: outgoing.get(glyph.key), moving: true }
  })
})
</script>

<template>
  <span
    class="mist-number-flip"
    :data-direction="transition && transition.to < transition.from ? 'down' : 'up'"
    :style="{ '--mist-flip-duration': `${duration}ms` }"
  >
    <span class="mist-interaction-sr-only">{{ formatter.format(value) }}</span>
    <span class="mist-number-value" aria-hidden="true">
      <span
        v-for="column in columns"
        :key="column.key"
        class="mist-number-glyph"
        :data-digit="column.digit || undefined"
        :data-moving="column.moving"
      >
        <span v-if="column.previous !== undefined" class="mist-number-old">{{ column.previous }}</span>
        <span class="mist-number-new">{{ column.text }}</span>
      </span>
    </span>
  </span>
</template>
