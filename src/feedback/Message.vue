<script setup lang="ts">
import { message } from 'ant-design-vue'
import { defineComponent, h, ref, watch } from 'vue'
import { useLayerClass } from '../surface'
import type { MessageProps } from './types'
import { useNotice } from './useNotice'

const props = withDefaults(defineProps<MessageProps>(), { type: 'info', duration: 3 })
const emit = defineEmits<{ 'update:open': [open: boolean]; close: []; click: [event: Event] }>()
const slots = defineSlots<{ default?: () => import('vue').VNode[] }>()
// 每次重新打开都换一个 Ant holder。否则离场动画未结束时，旧 placement 会把新消息一起删掉，且不再回调 close。
const session = ref(0)
watch(() => props.open, open => { if (open) session.value += 1 })

const Session = defineComponent({
  name: 'MistMessageSession',
  setup() {
    const [api, Holder] = message.useMessage()
    const surface = useLayerClass()
    useNotice(
      () => ({ ...props, surface: surface.value }),
      ({ type, duration, content, surface }, key, onClose) => {
        api.open({
          key, type, duration, class: surface, onClose,
          content: () => slots.default?.() ?? content ?? '',
          onClick: event => emit('click', event),
        })
      },
      api.destroy,
      () => {
        emit('update:open', false)
        emit('close')
      },
    )
    return () => h(Holder)
  },
})
</script>

<template>
  <Session :key="session" />
</template>
