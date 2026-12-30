<script setup lang="ts">
import { computed, provide } from 'vue'
import { ConfigProvider, theme } from 'ant-design-vue'
import type { CSSProperties } from 'vue'
import type { MistProviderProps } from './types'
import { layerBlur, layerTheme } from './surface'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<MistProviderProps>(), {
  mode: 'light',
  accent: '#385ce8',
  glass: true,
  blur: 20,
})

const clamp = (value: number, limit: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : fallback
provide(layerTheme, computed(() => `mist-layer-${props.mode}${props.glass ? '' : ' mist-layer-solid'}`))
provide(layerBlur, computed(() => props.glass ? clamp(props.blur, 100, 20) : 0))
const appearance = computed<CSSProperties>(() => {
  const opacity = props.mode === 'dark' ? .78 : .72
  return {
    '--mist-accent': props.accent,
    '--mist-blur': `${clamp(props.blur, 100, 20)}px`,
    '--mist-opacity': clamp(props.opacity ?? opacity, 1, opacity),
  }
})
const antTheme = computed(() => ({
  algorithm: props.mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
  token: {
    colorPrimary: props.accent,
    colorLink: props.mode === 'dark' ? '#a9c3ff' : '#274eb5',
    colorText: props.mode === 'dark' ? '#edf1ff' : '#172648',
    colorTextSecondary: props.mode === 'dark' ? '#b4bfdb' : '#536283',
    colorTextDescription: props.mode === 'dark' ? '#b4bfdb' : '#536283',
    borderRadius: 10,
    fontFamily: 'inherit',
  },
}))
</script>

<template>
  <ConfigProvider :theme="antTheme">
    <div v-bind="$attrs" class="mist-root" :data-theme="mode" :data-glass="glass" :style="appearance">
      <slot />
    </div>
  </ConfigProvider>
</template>
