<script setup lang="ts">
import { Table } from 'ant-design-vue'
import { useSlots } from 'vue'
import GlassCard from './GlassCard.vue'
import type { ProTableProps } from './types'

defineOptions({ inheritAttrs: false })
defineProps<ProTableProps>()
const slots = useSlots()
const forwardedSlots = () => Object.keys(slots).filter((name) => name !== 'toolbar' && name !== 'heading')
</script>

<template>
  <GlassCard class="mist-pro-table">
    <header v-if="typeof title === 'string' || $slots.heading || $slots.toolbar" class="mist-pro-table-header">
      <div class="mist-pro-table-heading"><slot name="heading">{{ typeof title === 'string' ? title : '' }}</slot></div>
      <div v-if="$slots.toolbar" class="mist-pro-table-toolbar"><slot name="toolbar" /></div>
    </header>
    <Table v-bind="$attrs" :title="typeof title === 'function' ? title : undefined">
      <template v-for="name in forwardedSlots()" :key="name" #[name]="scope">
        <slot :name="name" v-bind="scope ?? {}" />
      </template>
    </Table>
  </GlassCard>
</template>
