import { isStatusFilter, sampleOrders, statusKeys, statusMeta, type StatusFilter } from '../orders/orders'
import { defaultTheme, parseAccent, parseBlur, parseOpacity, type ThemeConfig } from '../theme'

/** 生成代码前再校验一次，确保写进源码的只有白名单内的值。 */
export function safeTheme(theme: ThemeConfig): ThemeConfig {
  const base = defaultTheme(theme.mode === 'dark' ? 'dark' : 'light')
  return {
    mode: base.mode,
    accent: parseAccent(theme.accent) ?? base.accent,
    glass: theme.glass !== false,
    blur: parseBlur(String(theme.blur)) ?? base.blur,
    opacity: parseOpacity(String(theme.opacity)) ?? base.opacity,
  }
}

export function generateSfc(config: ThemeConfig, initial: StatusFilter = 'all'): string {
  const theme = safeTheme(config)
  const status = isStatusFilter(initial) ? initial : 'all'
  const statusLines = statusKeys.map(key => `  ${key}: { label: '${statusMeta[key].label}', tone: '${statusMeta[key].tone}' },`).join('\n')
  const orderLines = sampleOrders.map(order => `  { id: '${order.id}', customer: '${order.customer}', channel: '${order.channel}', amount: ${order.amount}, status: '${order.status}' },`).join('\n')
  const canvas = theme.mode === 'dark'
    ? 'radial-gradient(circle at 85% 15%, #5a4a8a, transparent 55%), radial-gradient(circle at 10% 90%, #1f4a8a, transparent 55%), #101935'
    : 'radial-gradient(circle at 85% 15%, #ffd9c2, transparent 55%), radial-gradient(circle at 10% 90%, #a9b8ff, transparent 55%), #e6eeff'

  return `<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Empty, GlassCard, Input, MistProvider, Select, Statistic, StatusTag } from '@mistora/ui'
import type { StatusTagItem } from '@mistora/ui'
import '@mistora/ui/style.css'

const theme = { mode: '${theme.mode}', accent: '${theme.accent}', glass: ${theme.glass}, blur: ${theme.blur}, opacity: ${theme.opacity} } as const

const statuses = {
${statusLines}
} satisfies Record<string, StatusTagItem>

const orders = [
${orderLines}
]

const options = [
  { label: '全部状态', value: 'all' },
  ...Object.entries(statuses).map(([value, item]) => ({ label: item.label, value })),
]
const status = ref('${status}')
const keyword = ref('')
const visible = computed(() => orders.filter(order =>
  (status.value === 'all' || order.status === status.value) &&
  \`\${order.id} \${order.customer} \${order.channel}\`.toLowerCase().includes(keyword.value.trim().toLowerCase()),
))
const total = computed(() => visible.value.reduce((sum, order) => sum + order.amount, 0))

function reset() {
  status.value = 'all'
  keyword.value = ''
}
</script>

<template>
  <MistProvider v-bind="theme" class="stage">
    <GlassCard class="panel">
      <Statistic title="订单金额" :value="total">
        <template #prefix>¥</template>
      </Statistic>
      <div class="filters">
        <Input v-model:value="keyword" aria-label="搜索订单" placeholder="客户或订单号" allow-clear />
        <Select v-model:value="status" aria-label="订单状态" :options="options" class="status" />
        <Button @click="reset">重置筛选</Button>
      </div>
      <ul v-if="visible.length" class="list">
        <li v-for="order in visible" :key="order.id">
          <span>{{ order.customer }}</span>
          <StatusTag :status="order.status" :statuses="statuses" />
          <b>¥{{ order.amount.toLocaleString('zh-CN') }}</b>
        </li>
      </ul>
      <Empty v-else>
        <template #description>没有符合条件的订单</template>
        <Button type="primary" @click="reset">查看全部订单</Button>
      </Empty>
    </GlassCard>
  </MistProvider>
</template>

<style scoped>
.stage {
  padding: 32px 16px;
  background: ${canvas};
}

.panel {
  max-width: 560px;
  margin: 0 auto;
  padding: 24px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0;
}

.filters > :first-child {
  flex: 1 1 160px;
}

.status {
  width: 120px;
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.list li {
  display: grid;
  grid-template-columns: 1fr auto 96px;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--mist-border);
}

.list b {
  text-align: right;
}
</style>
`
}
