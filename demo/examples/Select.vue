<script setup lang="ts">
import { ref } from 'vue'
import { Select } from '@mistora/ui'

const departments = ['采购部', '仓储部', '财务部'].map(name => ({ label: name, value: name }))
const department = ref<string>()
</script>

<template>
  <div class="example-stack">
    <Select aria-label="部门" v-model:value="department" :options="departments" placeholder="选择部门" allow-clear />
    <span class="example-note">统计范围：{{ department ?? '全部部门' }}</span>
  </div>
</template>
