<script setup lang="ts">
import { CopyText } from '@mistora/ui'

const projectCode = 'MS-2026-014'
</script>

<template>
  <CopyText :text="projectCode" copy-label="复制编号">
    <template #default="{ text }"><code>{{ text }}</code></template>
  </CopyText>
</template>
