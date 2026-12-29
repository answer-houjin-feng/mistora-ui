<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from '@mistora/ui'

const threshold = ref(70)
const marks = { 50: '50%', 100: '100%' }
</script>

<template>
  <div class="example-stack">
    <span>仓容预警阈值</span>
    <Slider aria-label-for-handle="仓容预警阈值" v-model:value="threshold" :min="50" :max="100" :step="5" :marks="marks" />
    <span class="example-note">仓容达到 {{ threshold }}% 时告警</span>
  </div>
</template>
