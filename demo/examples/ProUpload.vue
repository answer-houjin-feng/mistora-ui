<script setup lang="ts">
import { ref } from 'vue'
import { ProUpload } from '@mistora/ui'

const files = ref<File[]>([])
const maxImageBytes = 2 * 1024 * 1024
</script>

<template>
  <ProUpload v-model="files" accept=".png,.jpg,.jpeg" :max-count="3" :max-size="maxImageBytes" />
  <p>已选 {{ files.length }} 个文件。此示例不会发送文件。</p>
</template>
