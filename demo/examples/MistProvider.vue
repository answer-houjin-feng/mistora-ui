<script setup lang="ts">
import { ref } from 'vue'
import { Button, GlassCard, Input, MistProvider } from '@mistora/ui'

const mode = ref<'light' | 'dark'>('light')
const glass = ref(true)
const workspace = ref('')
const saved = ref('')
</script>

<template>
  <div class="preview-tools">
    <div class="segmented" aria-label="预览模式">
      <button type="button" :aria-pressed="mode === 'light'" @click="mode = 'light'">浅色</button>
      <button type="button" :aria-pressed="mode === 'dark'" @click="mode = 'dark'">深色</button>
    </div>
    <Button @click="glass = !glass">{{ glass ? '关闭玻璃' : '开启玻璃' }}</Button>
  </div>
  <MistProvider :mode="mode" :glass="glass" class="nested-theme">
    <GlassCard class="nested-card">
      <strong>工作区偏好</strong>
      <Input v-model:value="workspace" aria-label="工作区名称" placeholder="输入工作区名称" />
      <div class="native-actions">
        <Button type="primary" :disabled="!workspace.trim()" @click="saved = workspace.trim()">确认</Button>
        <Button @click="workspace = saved">取消</Button>
      </div>
      <p v-if="saved" role="status">当前工作区：{{ saved }}</p>
    </GlassCard>
  </MistProvider>
</template>
