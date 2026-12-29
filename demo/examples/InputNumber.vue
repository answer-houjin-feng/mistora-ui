<script setup lang="ts">
import { ref } from 'vue'
import { InputNumber } from '@mistora/ui'

const stockLimit = ref<number | undefined>(20)
</script>

<template>
  <div class="example-stack">
    <label>库存预警线
      <InputNumber :value="stockLimit" :min="0" :max="500" :step="5"
        @update:value="stockLimit = typeof $event === 'number' ? $event : undefined" />
    </label>
    <span class="example-note">{{ stockLimit === undefined ? '未设置预警线' : `库存低于 ${stockLimit} 件时告警` }}</span>
  </div>
</template>
