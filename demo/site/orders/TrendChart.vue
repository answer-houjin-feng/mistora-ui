<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { formatAmount } from './orders'

const props = defineProps<{ points: { label: string; value: number }[] }>()
const gradient = `trend-${useId()}`
const width = 480
const height = 120
const top = 14
const bottom = 112
const inset = 8
const active = ref<number | null>(null)

const coords = computed(() => {
  const peak = Math.max(...props.points.map(point => point.value), 1)
  const span = (width - inset * 2) / Math.max(props.points.length - 1, 1)
  return props.points.map((point, index) => ({
    ...point,
    x: inset + span * index,
    y: bottom - (point.value / peak) * (bottom - top),
  }))
})
const line = computed(() => coords.value.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' '))
const area = computed(() => `${line.value} L${width - inset} ${height} L${inset} ${height} Z`)
const summary = computed(() => `近 7 日订单金额走势：${props.points.map(point => `${point.label} ${formatAmount(point.value)}`).join('，')}`)
const focus = computed(() => coords.value[active.value ?? coords.value.length - 1]!)
const percent = (value: number, total: number) => `${(value / total) * 100}%`
</script>

<template>
  <figure class="trend">
    <figcaption class="trend-caption">
      <span>近 7 日走势</span>
      <span aria-hidden="true">{{ focus.label }} <b>{{ formatAmount(focus.value) }}</b></span>
    </figcaption>
    <div class="trend-plot" role="img" :aria-label="summary" @pointerleave="active = null">
      <svg :viewBox="`0 0 ${width} ${height}`" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient :id="gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="currentColor" stop-opacity=".26" />
            <stop offset="1" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path class="trend-grid" :d="`M0 ${top}H${width}M0 ${(top + bottom) / 2}H${width}M0 ${bottom}H${width}`" />
        <path :d="area" :fill="`url(#${gradient})`" />
        <path class="trend-cursor" :d="`M${focus.x} ${focus.y}V${bottom}`" />
        <path class="trend-line" :d="line" />
      </svg>
      <span class="trend-dot" :style="{ left: percent(focus.x, width), top: percent(focus.y, height) }" />
      <div class="trend-hits">
        <span v-for="(point, index) in coords" :key="point.label" @pointerenter="active = index" @click="active = index" />
      </div>
    </div>
    <div class="trend-axis" aria-hidden="true">
      <span v-for="point in coords" :key="point.label">{{ point.label }}</span>
    </div>
  </figure>
</template>
