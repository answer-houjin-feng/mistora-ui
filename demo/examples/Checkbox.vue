<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from '@mistora/ui'

const includeArchived = ref(false)
</script>

<template>
  <div class="example-stack">
    <Checkbox v-model:checked="includeArchived">包含已归档项目</Checkbox>
    <Checkbox disabled>包含已删除项目（无权限）</Checkbox>
    <span class="example-note">显示：{{ includeArchived ? '全部未删除项目' : '仅进行中的项目' }}</span>
  </div>
</template>
