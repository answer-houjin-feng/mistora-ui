<script setup lang="ts">
import { ref } from 'vue'
import { RadioGroup } from '@mistora/ui'

const periods = ['本周', '本月', '本季度']
const period = ref(periods[0])
</script>

<template>
  <div class="example-stack">
    <RadioGroup v-model:value="period" :options="periods" option-type="button" button-style="solid" />
    <span class="example-note">报表周期：{{ period }}</span>
  </div>
</template>
