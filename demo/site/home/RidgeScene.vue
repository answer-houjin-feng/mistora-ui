<script setup lang="ts">
import { useId } from 'vue'
import type { ThemeMode } from '../theme'
import { ridgeFacets, ridgeLine, ridgeShape, ridges, ridgeTop, sceneHeight, sceneWidth, stars } from './ridges'

defineProps<{ mode: ThemeMode; fit?: string }>()
const uid = `ridge-${useId()}`
const paint = (name: string) => `url(#${uid}-${name})`
const layers = ridges.map((ridge, index) => ({
  ...ridge,
  line: ridgeLine(ridge.points),
  shape: ridgeShape(ridge.points),
  top: ridgeTop(ridge.points),
  facets: ridgeFacets(ridge.outline, 260 - index * 40),
}))
</script>

<template>
  <div class="scene" aria-hidden="true">
    <div class="scene-sky" />
    <svg v-if="mode === 'dark'" class="scene-stars">
      <circle v-for="(star, i) in stars" :key="i" :cx="`${star.x}%`" :cy="`${star.y}%`" :r="star.r" :opacity="star.o" />
    </svg>
    <div class="scene-glow" />
    <svg class="scene-ridges" :viewBox="`0 0 ${sceneWidth} ${sceneHeight}`" :preserveAspectRatio="fit ?? 'xMidYMax slice'">
      <defs>
        <template v-for="layer in layers" :key="layer.id">
          <linearGradient :id="`${uid}-${layer.id}`" :class="`stop-${layer.id}`" x1="0" :y1="layer.top" x2="0" :y2="layer.mist + 90" gradientUnits="userSpaceOnUse">
            <stop offset="0" class="s0" />
            <stop offset=".55" class="s1" />
            <stop offset="1" class="s2" />
          </linearGradient>
          <clipPath :id="`${uid}-${layer.id}-clip`"><path :d="layer.shape" /></clipPath>
        </template>
        <linearGradient :id="`${uid}-hue`" class="stop-hue" x1="0" y1="0" :x2="sceneWidth" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" class="s0" />
          <stop offset=".5" class="s1" />
          <stop offset=".8" class="s2" />
          <stop offset="1" class="s3" />
        </linearGradient>
        <linearGradient :id="`${uid}-rim`" class="stop-rim" x1="0" y1="0" :x2="sceneWidth" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" class="s0" />
          <stop offset=".45" class="s1" />
          <stop offset=".78" class="s2" />
          <stop offset="1" class="s3" />
        </linearGradient>
        <linearGradient :id="`${uid}-shade`" class="stop-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="s0" />
          <stop offset=".8" class="s1" />
        </linearGradient>
        <linearGradient :id="`${uid}-lit`" class="stop-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="s0" />
          <stop offset=".8" class="s1" />
        </linearGradient>
        <linearGradient :id="`${uid}-mist`" class="stop-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="s0" />
          <stop offset=".3" class="s1" />
          <stop offset=".6" class="s2" />
        </linearGradient>
        <linearGradient :id="`${uid}-fade`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" />
          <stop offset=".75" stop-color="#000" />
        </linearGradient>
        <mask v-for="layer in layers" :id="`${uid}-${layer.id}-mask`" :key="layer.id" maskUnits="userSpaceOnUse" x="-40" :y="layer.top" :width="sceneWidth + 80" :height="layer.mist - layer.top + 60">
          <rect x="-40" :y="layer.top" :width="sceneWidth + 80" :height="layer.mist - layer.top + 60" :fill="paint('fade')" />
        </mask>
        <radialGradient :id="`${uid}-wisp`" class="stop-wisp">
          <stop offset="0" class="s0" />
          <stop offset="1" class="s1" />
        </radialGradient>
        <radialGradient :id="`${uid}-halo`" class="stop-halo">
          <stop offset="0" class="s0" />
          <stop offset=".35" class="s1" />
          <stop offset="1" class="s2" />
        </radialGradient>
        <mask :id="`${uid}-moon`">
          <circle cx="842" cy="196" r="22" fill="#fff" />
          <circle cx="853" cy="188" r="20" fill="#000" />
        </mask>
      </defs>
      <circle class="scene-halo" cx="1060" cy="280" r="420" :fill="paint('halo')" />
      <circle v-if="mode === 'dark'" class="scene-orb" cx="842" cy="196" r="22" :mask="paint('moon')" />
      <g v-for="layer in layers" :key="layer.id" :class="`layer-${layer.id}`">
        <path :d="layer.shape" :fill="paint(layer.id)" />
        <g :clip-path="paint(`${layer.id}-clip`)">
          <rect x="-40" :y="layer.top" :width="sceneWidth + 80" :height="layer.mist - layer.top + 60" :fill="paint('hue')" :mask="paint(`${layer.id}-mask`)" />
          <path v-for="(facet, i) in layer.facets" :key="i" :d="facet.d" :fill="paint(facet.lit ? 'lit' : 'shade')" />
        </g>
        <path :d="layer.line" class="scene-rim-glow" :stroke="paint('rim')" />
        <path :d="layer.line" class="scene-rim" :stroke="paint('rim')" />
        <rect x="-40" :y="layer.mist - 150" :width="sceneWidth + 80" height="480" :fill="paint('mist')" />
        <ellipse class="scene-wisp" :cx="300 + layer.mist" :cy="layer.mist - 20" rx="520" ry="46" :fill="paint('wisp')" />
        <ellipse class="scene-wisp scene-wisp--slow" :cx="layer.mist - 160" :cy="layer.mist + 6" rx="460" ry="38" :fill="paint('wisp')" />
      </g>
    </svg>
    <div class="scene-veil" />
  </div>
</template>
