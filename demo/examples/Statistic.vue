<script setup lang="ts">
import { Statistic } from '@mistora/ui'
</script>

<template>
  <div class="example-row">
    <Statistic title="待拨付金额" :value="28500.5" :precision="2">
      <template #prefix>¥</template>
    </Statistic>
  </div>
</template>
