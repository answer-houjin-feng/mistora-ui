<script setup lang="ts">
import { ref } from 'vue'
import { Steps } from '@mistora/ui'

const current = ref(0)
const steps = [{ title: '登记入库' }, { title: '核对数量' }, { title: '确认上架' }]
</script>

<template>
  <div class="example-stack">
    <Steps v-model:current="current" :items="steps" size="small" />
    <span class="example-note">当前查看：{{ steps[current]?.title }}</span>
  </div>
</template>
