<script setup lang="ts">
import type { DemoKit } from './orders/orders'

defineProps<{ modelValue: DemoKit; label?: string; busy?: DemoKit }>()
const emit = defineEmits<{ 'update:modelValue': [kit: DemoKit]; intent: [kit: DemoKit] }>()
const options: { value: DemoKit; label: string }[] = [
  { value: 'ant', label: '原生 Ant' },
  { value: 'mist', label: 'Mistora' },
]
</script>

<template>
  <div class="kit-switch" role="group" :aria-label="label ?? '切换组件风格'">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :data-kit-option="option.value"
      :aria-pressed="modelValue === option.value"
      :aria-busy="busy === option.value || undefined"
      @pointerenter="emit('intent', option.value)"
      @focus="emit('intent', option.value)"
      @click="emit('update:modelValue', option.value)"
    >{{ option.label }}</button>
  </div>
</template>
