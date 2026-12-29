<script setup lang="ts">
import { computed, ref } from 'vue'
import { Pagination } from '@mistora/ui'

const total = 57
const page = ref(1)
const pageSize = ref(10)
const first = computed(() => (page.value - 1) * pageSize.value + 1)
const last = computed(() => Math.min(page.value * pageSize.value, total))
</script>

<template>
  <div class="example-stack">
    <span class="example-note">显示供应商档案第 {{ first }}–{{ last }} 条，共 {{ total }} 条</span>
    <Pagination v-model:current="page" v-model:pageSize="pageSize" :total="total" show-size-changer />
  </div>
</template>
