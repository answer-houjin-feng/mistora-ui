export type OrderStatus = 'paid' | 'shipping' | 'pending' | 'refunded' | 'cancelled'
export type StatusFilter = OrderStatus | 'all'
export type DemoKit = 'mist' | 'ant'

export interface Order {
  id: string
  customer: string
  channel: string
  day: number
  amount: number
  status: OrderStatus
}

export interface OrderFilter {
  status: StatusFilter
  keyword: string
}

export const statusMeta: Record<OrderStatus, { label: string; tone: 'success' | 'info' | 'warning' | 'danger' | 'neutral'; color: string }> = {
  paid: { label: '已成交', tone: 'success', color: 'success' },
  shipping: { label: '配送中', tone: 'info', color: 'processing' },
  pending: { label: '待付款', tone: 'warning', color: 'warning' },
  refunded: { label: '已退款', tone: 'danger', color: 'error' },
  cancelled: { label: '已取消', tone: 'neutral', color: 'default' },
}

export const statusKeys = Object.keys(statusMeta) as OrderStatus[]
export const statusOptions: { label: string; value: StatusFilter }[] = [
  { label: '全部状态', value: 'all' },
  ...statusKeys.map(value => ({ label: statusMeta[value].label, value })),
]

export const isStatusFilter = (value: unknown): value is StatusFilter =>
  value === 'all' || statusKeys.includes(value as OrderStatus)

export const trendDays = ['12/24', '12/25', '12/26', '12/27', '12/28', '12/29', '12/30'] as const

// 按日期倒序。「已取消」刻意留空，方便直接看到空结果。
export const sampleOrders: readonly Order[] = [
  { id: 'MO-2418', customer: '青岚茶舍', channel: '企业采购', day: 6, amount: 11860, status: 'paid' },
  { id: 'MO-2417', customer: '北屿书店', channel: '线上商城', day: 6, amount: 5420, status: 'shipping' },
  { id: 'MO-2416', customer: '栖木家居', channel: '门店自提', day: 6, amount: 3380, status: 'pending' },
  { id: 'MO-2415', customer: '远山户外', channel: '企业采购', day: 5, amount: 7640, status: 'paid' },
  { id: 'MO-2414', customer: '白露花艺', channel: '线上商城', day: 5, amount: 2260, status: 'shipping' },
  { id: 'MO-2413', customer: '澄江咖啡', channel: '门店自提', day: 5, amount: 3180, status: 'pending' },
  { id: 'MO-2412', customer: '松间民宿', channel: '企业采购', day: 4, amount: 14200, status: 'paid' },
  { id: 'MO-2411', customer: '拾光文具', channel: '线上商城', day: 4, amount: 3480, status: 'refunded' },
  { id: 'MO-2410', customer: '云汀陶艺', channel: '门店自提', day: 4, amount: 7760, status: 'shipping' },
  { id: 'MO-2409', customer: '南枝烘焙', channel: '线上商城', day: 3, amount: 6340, status: 'paid' },
  { id: 'MO-2408', customer: '听雨琴行', channel: '企业采购', day: 3, amount: 3920, status: 'pending' },
  { id: 'MO-2407', customer: '半山酒庄', channel: '企业采购', day: 2, amount: 13850, status: 'paid' },
  { id: 'MO-2406', customer: '鹿野营地', channel: '线上商城', day: 2, amount: 4650, status: 'refunded' },
  { id: 'MO-2405', customer: '青岚茶舍', channel: '线上商城', day: 1, amount: 4890, status: 'paid' },
  { id: 'MO-2404', customer: '石阶印务', channel: '门店自提', day: 1, amount: 2940, status: 'shipping' },
  { id: 'MO-2403', customer: '晓风果园', channel: '企业采购', day: 0, amount: 8620, status: 'paid' },
  { id: 'MO-2402', customer: '北屿书店', channel: '门店自提', day: 0, amount: 3180, status: 'pending' },
]

export const keywordLimit = 24
export const defaultFilter = (): OrderFilter => ({ status: 'all', keyword: '' })
export const isFiltered = (filter: OrderFilter) => filter.status !== 'all' || filter.keyword.trim() !== ''

export function filterOrders(orders: readonly Order[], filter: OrderFilter): Order[] {
  const keyword = filter.keyword.normalize('NFKC').trim().toLowerCase()
  return orders.filter(order =>
    (filter.status === 'all' || order.status === filter.status) &&
    (!keyword || `${order.id} ${order.customer} ${order.channel}`.toLowerCase().includes(keyword)),
  )
}

export function summarize(orders: readonly Order[]) {
  const total = orders.reduce((sum, order) => sum + order.amount, 0)
  const trend = trendDays.map((label, day) => ({
    label,
    value: orders.reduce((sum, order) => order.day === day ? sum + order.amount : sum, 0),
  }))
  return { total, count: orders.length, average: orders.length ? Math.round(total / orders.length) : 0, trend }
}

const currency = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 })
export const formatAmount = (value: number) => `¥${currency.format(value)}`

export const pageCount = (total: number, size: number) => Math.max(1, Math.ceil(total / size))
export const clampPage = (page: number, total: number, size: number) =>
  Math.min(pageCount(total, size), Math.max(1, Math.trunc(page) || 1))
