<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { Check, Copy } from '@lucide/vue'
import { useCopy } from '../clipboard'
import { installLine } from '../meta'

const { status, copy } = useCopy()
const code = ref<HTMLElement>()

async function onCopy() {
  if (await copy(installLine)) return
  await nextTick()
  if (code.value) window.getSelection()?.selectAllChildren(code.value)
}
</script>

<template>
  <div class="install">
    <div class="install-line">
      <span class="install-prompt" aria-hidden="true">$</span>
      <code ref="code">{{ installLine }}</code>
      <button type="button" class="install-copy" :aria-label="`复制安装命令 ${installLine}`" @click="onCopy">
        <Check v-if="status === 'copied'" :size="15" aria-hidden="true" />
        <Copy v-else :size="15" aria-hidden="true" />
        <span>{{ status === 'copied' ? '已复制' : '复制' }}</span>
      </button>
    </div>
    <p class="install-status" :class="{ 'is-error': status === 'failed' }" role="status">
      <template v-if="status === 'failed'">复制失败，命令已选中，请手动复制。</template>
      <span v-else-if="status === 'copied'" class="sr-only">安装命令已复制</span>
    </p>
  </div>
</template>
