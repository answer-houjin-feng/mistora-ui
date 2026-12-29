<script setup lang="ts">
import { ref } from 'vue'
import { Button, Popover } from '@mistora/ui'

const open = ref(false)
</script>

<template>
  <div class="example-row">
    <Popover v-model:open="open" trigger="click" title="值班安排">
      <template #content>
        <div class="example-stack">
          <span>陈晓 · 09:00–18:00 · 仓库一号岗</span>
          <Button size="small" @click="open = false">收起安排</Button>
        </div>
      </template>
      <Button>查看今日值班</Button>
    </Popover>
  </div>
</template>
