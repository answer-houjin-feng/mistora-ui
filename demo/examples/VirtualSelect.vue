<script setup lang="ts">
import { ref } from 'vue'
import { VirtualSelect, type VirtualSelectOption, type VirtualSelectValue } from '@mistora/ui'

const options: VirtualSelectOption[] = Array.from({ length: 25_000 }, (_, index) => ({
  value: index,
  label: `档案 ${String(index).padStart(5, '0')}`,
  disabled: index % 100 === 0,
}))
const value = ref<VirtualSelectValue | null>(null)
</script>

<template>
  <section class="mist-select-example">
    <p>从 25,000 份档案中单选。试搜「2499」，用上下键和回车选择。</p>
    <p>已选档案编号：{{ value ?? '未选择' }}</p>
    <VirtualSelect v-model:value="value" :options="options" aria-label="档案" placeholder="输入档案编号" :list-height="200">
      <template #empty="{ query }">没有找到包含「{{ query }}」的档案</template>
    </VirtualSelect>
  </section>
</template>

<style scoped lang="scss">
.mist-select-example {
  min-block-size: 320px;
  min-inline-size: 0;
}
</style>
