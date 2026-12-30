<script setup lang="ts">
import { computed, defineAsyncComponent, ref, useId } from 'vue'
import { ChevronLeft, ChevronRight, Search } from '@lucide/vue'
import { orderControls, StatusTag } from './kits'
import type { NativeKit } from './nativeKit'
import TrendChart from './TrendChart.vue'
import {
  clampPage, defaultFilter, filterOrders, pageCount, formatAmount, isFiltered, isStatusFilter, keywordLimit,
  sampleOrders, statusMeta, statusOptions, summarize, trendDays,
  type DemoKit, type Order, type OrderFilter,
} from './orders'

const props = withDefaults(defineProps<{ kit: DemoKit; filter: OrderFilter; limit?: number; compact?: boolean; page?: number; tag?: NativeKit['Tag'] }>(), {
  tag: undefined,
  limit: 5,
  compact: false,
  page: undefined,
})
const emit = defineEmits<{ 'update:filter': [filter: OrderFilter]; 'update:page': [page: number]; busy: [busy: boolean] }>()

// 详情弹窗首次打开时才加载，悬停或聚焦订单行时预先拉取。
const loadDetail = () => import('./OrderDetail.vue')
const detailFailed = defineModel<boolean>('detailFailed')
const OrderDetail = defineAsyncComponent({
  loader: loadDetail,
  // 卸载失败的详情，解除暂缓；再次点击订单会重新加载。
  onError(_error, _retry, fail) {
    detail.value = null
    detailOpen.value = false
    detailFailed.value = true
    setOverlay('detail', false)
    fail()
  },
})
const preloadDetail = () => { loadDetail().catch(() => {}) }

const ui = computed(() => orderControls[props.kit])
const titleId = `orders-${useId()}`
const orders = computed(() => filterOrders(sampleOrders, props.filter))
const stats = computed(() => summarize(orders.value))
const paged = computed(() => props.page !== undefined)
const pages = computed(() => pageCount(orders.value.length, props.limit))
const current = computed(() => clampPage(props.page ?? 1, orders.value.length, props.limit))
const start = computed(() => (current.value - 1) * props.limit)
const visible = computed(() => orders.value.slice(start.value, start.value + props.limit))
const filtered = computed(() => isFiltered(props.filter))
const detail = ref<Order | null>(null)
const detailOpen = ref(false)

// 详情或下拉展开时通知外层暂缓替换面板。详情等到 afterClose，此时焦点已回到订单行。
const overlays = { status: false, detail: false }
function setOverlay(name: keyof typeof overlays, open: boolean) {
  overlays[name] = open
  emit('busy', overlays.status || overlays.detail)
}

const setStatus = (value: unknown) => emit('update:filter', { ...props.filter, status: isStatusFilter(value) ? value : 'all' })
const setKeyword = (value: unknown) => emit('update:filter', { ...props.filter, keyword: String(value ?? '').slice(0, keywordLimit) })
const reset = () => emit('update:filter', defaultFilter())
function openDetail(order: Order) {
  detailFailed.value = false
  detail.value = order
  detailOpen.value = true
  setOverlay('detail', true)
}
</script>

<template>
  <section class="orders" :class="[`orders--${kit}`, { 'orders--compact': compact }]" :aria-labelledby="titleId">
    <header class="orders-head">
      <div>
        <h2 :id="titleId" class="orders-title">订单工作台</h2>
        <p class="orders-sub">{{ trendDays[0] }} – {{ trendDays[6] }} · 示例数据</p>
      </div>
      <component :is="ui.Button" size="small" :disabled="!filtered" data-action="reset-filter" @click="reset">重置筛选</component>
    </header>

    <div class="orders-metrics" aria-live="polite">
      <div class="orders-metric orders-metric--main">
        <span>订单金额</span>
        <strong data-metric="total">{{ formatAmount(stats.total) }}</strong>
      </div>
      <div class="orders-metric">
        <span>订单数</span>
        <strong data-metric="count">{{ stats.count }}</strong>
      </div>
      <div class="orders-metric">
        <span>平均金额</span>
        <strong data-metric="average">{{ formatAmount(stats.average) }}</strong>
      </div>
    </div>

    <TrendChart :points="stats.trend" />

    <div class="orders-filters">
      <div class="orders-search">
        <component :is="ui.Input" :value="filter.keyword" aria-label="搜索订单" placeholder="搜索订单" :maxlength="keywordLimit" allow-clear @update:value="setKeyword">
          <template #prefix><Search :size="14" aria-hidden="true" /></template>
        </component>
      </div>
      <div class="orders-status">
        <component :is="ui.Select" :value="filter.status" aria-label="订单状态" :options="statusOptions" @update:value="setStatus" @dropdownVisibleChange="setOverlay('status', $event)" />
      </div>
    </div>

    <div class="orders-body" :style="{ '--rows': limit }">
      <ul v-if="visible.length" class="orders-list">
        <li v-for="order in visible" :key="order.id">
          <button type="button" class="orders-row" :aria-label="`查看订单 ${order.id}，${order.customer}，${statusMeta[order.status].label}，${formatAmount(order.amount)}`" aria-haspopup="dialog" @pointerenter="preloadDetail" @focus="preloadDetail" @click="openDetail(order)">
            <span class="orders-who">
              <b>{{ order.customer }}</b>
              <small>{{ order.id }} · {{ compact ? trendDays[order.day] : order.channel }}</small>
            </span>
            <span class="orders-tag">
              <component :is="tag" v-if="tag" :color="statusMeta[order.status].color">{{ statusMeta[order.status].label }}</component>
              <StatusTag v-else :status="order.status" :statuses="statusMeta" />
            </span>
            <span class="orders-amount">{{ formatAmount(order.amount) }}</span>
          </button>
        </li>
      </ul>
      <div v-else class="orders-empty" role="status">
        <component :is="ui.Empty" :image-style="{ height: compact ? '40px' : '56px' }">
          <template #description>没有符合条件的订单</template>
          <component :is="ui.Button" type="primary" size="small" @click="reset">查看全部订单</component>
        </component>
      </div>
    </div>
    <div class="orders-foot">
      <span v-if="detailFailed" role="alert">详情加载失败，请重试或刷新页面</span>
      <template v-if="paged">
        <span v-if="!detailFailed" aria-live="polite">{{ orders.length ? `${start + 1}–${start + visible.length} / ${orders.length} 笔` : '共 0 笔' }}</span>
        <nav class="orders-pager" aria-label="订单分页">
          <component :is="ui.Button" size="small" aria-label="上一页" :disabled="current <= 1" @click="emit('update:page', current - 1)">
            <template #icon><ChevronLeft :size="14" aria-hidden="true" /></template>
          </component>
          <span data-page>{{ current }} / {{ pages }}</span>
          <component :is="ui.Button" size="small" aria-label="下一页" :disabled="current >= pages" @click="emit('update:page', current + 1)">
            <template #icon><ChevronRight :size="14" aria-hidden="true" /></template>
          </component>
        </nav>
      </template>
      <template v-else>
        <span v-if="!detailFailed">{{ orders.length ? `显示 ${visible.length} / ${orders.length} 笔` : '共 0 笔' }}</span>
        <slot name="foot" />
      </template>
    </div>

    <OrderDetail v-if="detail" v-model:open="detailOpen" :kit="kit" :order="detail" @closed="setOverlay('detail', false)" />
  </section>
</template>
