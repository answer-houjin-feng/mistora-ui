<script setup lang="ts">
import { Modal } from 'ant-design-vue'
import { Modal as MistModal } from '../../../src/controls/Modal'
import { orderControls } from './kits'
import { formatAmount, statusMeta, trendDays, type DemoKit, type Order } from './orders'

const props = defineProps<{ kit: DemoKit; order: Order }>()
const emit = defineEmits<{ closed: [] }>()
const open = defineModel<boolean>('open', { required: true })
const Dialog = props.kit === 'mist' ? MistModal : Modal
const { Button } = orderControls[props.kit]
</script>

<template>
  <component :is="Dialog" v-model:open="open" :title="`订单 ${order.id}`" :width="400" centered :after-close="() => emit('closed')">
    <dl class="order-detail">
      <div><dt>客户</dt><dd>{{ order.customer }}</dd></div>
      <div><dt>渠道</dt><dd>{{ order.channel }}</dd></div>
      <div><dt>下单日期</dt><dd>{{ trendDays[order.day] }}</dd></div>
      <div><dt>状态</dt><dd>{{ statusMeta[order.status].label }}</dd></div>
      <div><dt>金额</dt><dd>{{ formatAmount(order.amount) }}</dd></div>
    </dl>
    <template #footer>
      <component :is="Button" type="primary" @click="open = false">知道了</component>
    </template>
  </component>
</template>
