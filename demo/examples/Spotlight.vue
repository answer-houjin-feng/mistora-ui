<script setup lang="ts">
import { ref } from 'vue'
import { Spotlight } from '@mistora/ui'
import type { SpotlightCommand } from '@mistora/ui'

const open = ref(false)
const selection = ref('指令执行后会在这里显示')
const commands = [
  { id: 'new', label: '新建项目', description: '创建项目草稿', keywords: ['new', 'project'] },
  { id: 'review', label: '查看待审批', description: '定位需要你确认的申请', keywords: ['review', 'approval'] },
  { id: 'recent', label: '最近查看', description: '继续处理上次打开的内容', keywords: ['recent'] },
  { id: 'members', label: '成员目录', description: '查看项目成员与角色', keywords: ['members', 'team'] },
  { id: 'settings', label: '项目设置', description: '调整可见范围与通知', keywords: ['settings'] },
]
const outcomes: Record<string, string> = {
  new: '项目草稿 · 已创建空白草稿',
  review: '待审批 · 3 条申请需要确认',
  recent: '最近查看 · 品牌手册、季度复盘',
  members: '成员目录 · 已打开成员列表',
  settings: '项目设置 · 已打开设置页',
}
function execute(command: SpotlightCommand) {
  selection.value = outcomes[command.id]
}
</script>

<template>
  <div class="command-desk">
    <button type="button" class="launch" @click="open = true"><span aria-hidden="true">⌕</span> 打开指令面板</button>
    <p role="status">{{ selection }}</p>
    <Spotlight v-model:open="open" :commands="commands" :max-results="3" @select="execute" />
  </div>
</template>

<style scoped lang="scss">
.command-desk {
  display: grid;
  justify-items: start;
  gap: 10px;
}

.launch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 15px;
  border: 1px solid var(--mist-border);
  border-radius: 12px;
  box-shadow: inset 0 1px var(--mist-highlight), var(--mist-shadow);
  background: var(--mist-surface);
  color: var(--mist-text);
  cursor: pointer;
  font: inherit;
}

.launch:hover {
  background: var(--mist-soft);
}

.launch:focus-visible {
  outline: 2px solid var(--mist-accent);
  outline-offset: 2px;
}

.launch span {
  color: var(--mist-muted);
  font-size: 21px;
}

.command-desk p {
  margin: 0;
  font-size: 13px;
  color: var(--mist-muted);
}
</style>
