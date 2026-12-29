<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { Button } from 'ant-design-vue'
import type { CopyTextError, CopyTextProps } from './types'

const props = withDefaults(defineProps<CopyTextProps>(), { copyLabel: '复制' })
const emit = defineEmits<{
  copied: [text: string]
  copyError: [reason: CopyTextError]
}>()
defineSlots<{ default?: (scope: { text: string }) => unknown }>()

const feedback = ref('')
let latestAttempt = 0

watch(() => props.text, () => {
  latestAttempt += 1
  feedback.value = ''
}, { flush: 'sync' })
onBeforeUnmount(() => { latestAttempt += 1 })

function fail(attempt: number, reason: CopyTextError) {
  if (attempt !== latestAttempt) return
  feedback.value = reason === 'unavailable' ? '剪贴板不可用，请手动复制' : '复制失败，请手动复制'
  emit('copyError', reason)
}

async function copy() {
  if (props.disabled || props.text === '') return
  const attempt = ++latestAttempt
  const text = props.text
  feedback.value = ''
  try {
    const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard
    if (!clipboard || typeof clipboard.writeText !== 'function') {
      fail(attempt, 'unavailable')
      return
    }
    await clipboard.writeText(text)
  } catch {
    fail(attempt, 'rejected')
    return
  }
  if (attempt !== latestAttempt) return
  feedback.value = '已复制'
  emit('copied', text)
}
</script>

<template>
  <span class="mist-copy-text">
    <span class="mist-copy-text-value"><slot :text="text">{{ text }}</slot></span>
    <Button size="small" html-type="button" :disabled="disabled || text === ''" @click="copy">{{ copyLabel }}</Button>
    <span class="mist-copy-text-feedback" role="status">{{ feedback }}</span>
  </span>
</template>
