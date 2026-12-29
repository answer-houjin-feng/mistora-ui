<script setup lang="ts">
import { ref } from 'vue'
import { Cascader } from '@mistora/ui'

const sites = [
  { label: '华东', value: '华东', children: [{ label: '上海仓', value: '上海仓' }] },
  { label: '华南', value: '华南', children: [{ label: '深圳仓', value: '深圳仓' }] },
]
const site = ref<string[]>([])
</script>

<template>
  <div class="example-stack">
    <Cascader aria-label="调拨目的仓" v-model:value="site" :options="sites" placeholder="选择调拨目的仓" />
    <span class="example-note">目的仓：{{ site?.join(' / ') || '未选择' }}</span>
  </div>
</template>
