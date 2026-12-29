<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@mistora/ui'

const drafts = ref(0)
</script>

<template>
  <div class="example-row">
    <Button type="primary" @click="drafts += 1">添加盘点草稿</Button>
    <Button :disabled="drafts === 0" @click="drafts -= 1">撤回上一条</Button>
    <span class="example-note">草稿共 {{ drafts }} 条</span>
  </div>
</template>
