<script setup lang="ts">
import { computed, useId } from 'vue'
import { Button } from 'ant-design-vue'
import type { PermissionButtonProps } from './types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PermissionButtonProps>(), {
  allowed: false,
  deniedBehavior: 'disable',
})
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default?: () => unknown }>()

const hintId = useId()
const blocked = computed(() => !props.allowed || props.disabled)

function buttonAttrs(attrs: Record<string, unknown>) {
  // 这是按钮而不是链接；禁用时也不透传键盘等原生业务事件。
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'href' && (!blocked.value || !/^on[^a-z]/.test(key))))
}

function onClick(event: MouseEvent) {
  if (blocked.value) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <span v-if="allowed || deniedBehavior !== 'hide'" class="mist-permission-button">
    <Button
      v-bind="buttonAttrs($attrs)"
      html-type="button"
      :disabled="blocked"
      :aria-describedby="!allowed && deniedText ? [$attrs['aria-describedby'], hintId].filter(Boolean).join(' ') : $attrs['aria-describedby']"
      @click="onClick"
    >
      <span :inert="blocked"><slot /></span>
    </Button>
    <small v-if="!allowed && deniedText" :id="hintId">{{ deniedText }}</small>
  </span>
</template>
