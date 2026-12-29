<script setup lang="ts">
import { ref } from 'vue'
import { Button, Message } from '@mistora/ui'

const open = ref(false)
</script>

<template>
  <div class="example-row">
    <Button type="primary" @click="open = !open">{{ open ? '收起提示' : '显示成功提示' }}</Button>
    <Message v-model:open="open" type="success" :duration="2">工作台布局已保存</Message>
    <span class="example-note">提示将在 2 秒后自动关闭。</span>
  </div>
</template>
