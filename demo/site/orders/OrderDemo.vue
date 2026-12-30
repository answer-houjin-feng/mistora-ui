<script setup lang="ts">
import { ConfigProvider } from 'ant-design-vue'
import { ref } from 'vue'
import { GlassCard, MistProvider } from './kits'
import { loadedNativeKit as native } from './native'
import type { ThemeConfig } from '../theme'
import OrderPanel from './OrderPanel.vue'
import type { DemoKit, OrderFilter } from './orders'

defineProps<{ kit: DemoKit; theme: ThemeConfig; filter: OrderFilter; limit?: number; compact?: boolean; page?: number }>()
const emit = defineEmits<{ 'update:filter': [filter: OrderFilter]; 'update:page': [page: number]; busy: [busy: boolean] }>()
// 记在外层，切换面板后详情加载失败的提示仍可见。
const detailFailed = ref(false)
</script>

<template>
  <!-- 原生对照放在 MistProvider 之外。调用方需先备好 nativeKit。 -->
  <div v-if="kit === 'ant' && native" class="demo-native" data-kit="ant">
    <ConfigProvider :theme="native.theme">
      <component :is="native.Card" :body-style="{ padding: 'var(--demo-pad)' }">
        <OrderPanel kit="ant" :tag="native.Tag" :filter="filter" :limit="limit" :compact="compact" :page="page" @update:filter="emit('update:filter', $event)" @update:page="emit('update:page', $event)" v-model:detail-failed="detailFailed" @busy="emit('busy', $event)">
          <template v-if="$slots.foot" #foot><slot name="foot" /></template>
        </OrderPanel>
      </component>
    </ConfigProvider>
  </div>
  <MistProvider
    v-else
    class="demo-mist"
    data-kit="mist"
    :mode="theme.mode"
    :accent="theme.accent"
    :glass="theme.glass"
    :blur="theme.blur"
    :opacity="theme.opacity"
  >
    <GlassCard class="demo-glass" :class="{ 'demo-glass--compact': compact }">
      <OrderPanel kit="mist" :filter="filter" :limit="limit" :compact="compact" :page="page" @update:filter="emit('update:filter', $event)" @update:page="emit('update:page', $event)" v-model:detail-failed="detailFailed" @busy="emit('busy', $event)">
        <template v-if="$slots.foot" #foot><slot name="foot" /></template>
      </OrderPanel>
    </GlassCard>
  </MistProvider>
</template>
