<script setup lang="ts">
import { computed } from 'vue'
import { Check, Moon, RotateCcw, Sun } from '@lucide/vue'
import { blurRange, defaultTheme, isSameTheme, opacityRange, parseAccent, playgroundPresets, withMode, type ThemeConfig } from '../theme'

const props = defineProps<{ theme: ThemeConfig }>()
const emit = defineEmits<{ 'update:theme': [theme: ThemeConfig] }>()

const update = (patch: Partial<ThemeConfig>) => emit('update:theme', { ...props.theme, ...patch })
const valueOf = (event: Event) => (event.target as HTMLInputElement).value
const setAccent = (value: string) => {
  const accent = parseAccent(value)
  if (accent) update({ accent })
}
const isCustom = computed(() => !playgroundPresets.some(preset => preset.color === props.theme.accent))
const isDefault = computed(() => isSameTheme(props.theme, defaultTheme()))
const fill = (value: number, range: { min: number; max: number }) => ({ '--fill': `${((value - range.min) / (range.max - range.min)) * 100}%` })
</script>

<template>
  <form class="lab-controls" aria-label="Mistora 主题设置" @submit.prevent @reset.prevent="emit('update:theme', defaultTheme())">
    <fieldset class="lab-field">
      <legend>外观</legend>
      <div class="kit-switch">
        <button type="button" data-mode="light" :aria-pressed="theme.mode === 'light'" @click="emit('update:theme', withMode(theme, 'light'))"><Sun :size="14" aria-hidden="true" />浅色</button>
        <button type="button" data-mode="dark" :aria-pressed="theme.mode === 'dark'" @click="emit('update:theme', withMode(theme, 'dark'))"><Moon :size="14" aria-hidden="true" />深色</button>
      </div>
    </fieldset>

    <fieldset class="lab-field">
      <legend>强调色 <span class="mono lab-value" aria-hidden="true">{{ theme.accent }}</span></legend>
      <div class="lab-swatches">
        <button
          v-for="preset in playgroundPresets"
          :key="preset.color"
          type="button"
          class="lab-swatch"
          :style="{ '--swatch': preset.color }"
          :aria-label="preset.name"
          :title="preset.name"
          :aria-pressed="theme.accent === preset.color"
          @click="setAccent(preset.color)"
        ><Check v-if="theme.accent === preset.color" :size="14" :stroke-width="3" aria-hidden="true" /></button>
        <label class="lab-custom" :class="{ 'is-active': isCustom }" :style="isCustom ? { '--swatch': theme.accent } : undefined" title="自定义颜色">
          <input type="color" aria-label="自定义强调色" :value="theme.accent" @input="setAccent(valueOf($event))" />
        </label>
      </div>
    </fieldset>

    <div class="lab-field">
      <span id="lab-glass-label" class="lab-label">玻璃效果</span>
      <button type="button" class="lab-toggle" role="switch" aria-labelledby="lab-glass-label" :aria-checked="theme.glass" @click="update({ glass: !theme.glass })">
        <span class="lab-toggle-track" aria-hidden="true" />{{ theme.glass ? '开启' : '关闭' }}
      </button>
    </div>

    <div class="lab-field lab-range" :class="{ 'is-disabled': !theme.glass }">
      <label for="lab-blur" class="lab-label">模糊 <span class="mono lab-value" aria-hidden="true">{{ theme.blur }}px</span></label>
      <input id="lab-blur" type="range" v-bind="blurRange" :value="theme.blur" :disabled="!theme.glass" :aria-valuetext="`${theme.blur} 像素`" :style="fill(theme.blur, blurRange)" @input="update({ blur: Number(valueOf($event)) })" />
    </div>

    <div class="lab-field lab-range" :class="{ 'is-disabled': !theme.glass }">
      <label for="lab-opacity" class="lab-label">透明度 <span class="mono lab-value" aria-hidden="true">{{ theme.opacity.toFixed(2) }}</span></label>
      <input id="lab-opacity" type="range" v-bind="opacityRange" :value="theme.opacity" :disabled="!theme.glass" aria-describedby="lab-opacity-hint" :aria-valuetext="theme.opacity.toFixed(2)" :style="fill(theme.opacity, opacityRange)" @input="update({ opacity: Number(Number(valueOf($event)).toFixed(2)) })" />
      <span id="lab-opacity-hint" class="sr-only">对应 MistProvider 的 opacity，数值越大表面越不透明</span>
    </div>

    <button type="reset" class="lab-button lab-reset" :disabled="isDefault"><RotateCcw :size="14" aria-hidden="true" />恢复默认</button>
  </form>
</template>
