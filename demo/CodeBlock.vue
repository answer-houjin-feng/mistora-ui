<script setup lang="ts">
import { ref } from 'vue'
import { Check, Copy } from '@lucide/vue'

defineProps<{ code: string; language?: string }>()
const copyState = ref<'idle' | 'copied' | 'unavailable'>('idle')
async function copy(code: string) {
  try {
    await navigator.clipboard.writeText(code)
    copyState.value = 'copied'
  } catch {
    copyState.value = 'unavailable'
  }
}
</script>

<template>
  <div class="code-block">
    <div class="code-bar">
      <span>{{ language ?? 'Vue' }}</span>
      <button type="button" class="copy-button" @click="copy(code)">
        <Check v-if="copyState === 'copied'" :size="14" />
        <Copy v-else :size="14" />
        <span aria-live="polite">{{ copyState === 'copied' ? '已复制' : copyState === 'unavailable' ? '请手动复制' : '复制' }}</span>
      </button>
    </div>
    <pre><code>{{ code }}</code></pre>
  </div>
</template>
