<script setup lang="ts">
import { notification } from 'ant-design-vue'
import { defineComponent, h, ref, watch, type VNode } from 'vue'
import { useLayerClass } from '../surface'
import type { NotificationProps } from './types'
import { useNotice } from './useNotice'

const props = withDefaults(defineProps<NotificationProps>(), { placement: 'topRight', duration: 4.5 })
const emit = defineEmits<{ 'update:open': [open: boolean]; close: []; click: [] }>()
const slots = defineSlots<{ default?: () => VNode[]; action?: () => VNode[] }>()
// 与 Message 相同：快速重开不能复用正在离场的 placement。
const session = ref(0)
watch(() => props.open, open => { if (open) session.value += 1 })

const Session = defineComponent({
  name: 'MistNotificationSession',
  setup() {
    const [api, Holder] = notification.useNotification()
    const surface = useLayerClass()
    useNotice(
      () => ({ ...props, surface: surface.value }),
      ({ type, placement, duration, message, description, surface }, key, onClose) => {
        api.open({
          key, type, placement, duration, message, class: surface, onClose,
          description: () => slots.default?.() ?? description ?? '',
          btn: slots.action,
          onClick: () => emit('click'),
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
