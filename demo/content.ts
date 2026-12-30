import {
  Bell, BellDot, Binary, Boxes, CalendarDays, CalendarRange, ChartNoAxesColumn, ChevronDown,
  CircleCheck, CircleDot, CircleUserRound, Clock3, Columns3, Command, Copy, Dock, FileText, Footprints,
  Hash, Inbox, Layers, LayoutGrid, List, ListChecks, ListFilter, ListOrdered, ListTree, LoaderCircle,
  Lock, MessageCircleQuestion, MessageSquareText, MousePointer2, PanelRight, PanelsRightBottom,
  PanelsTopLeft, PanelTop, Percent, RectangleEllipsis, Search, SlidersHorizontal, SlidersVertical,
  SquareCheckBig, Table2, Tag, TextCursorInput, ToggleRight, TriangleAlert, Upload, Waypoints,
  type LucideIcon,
} from '@lucide/vue'
import { componentCatalog, type ComponentCategory, type ComponentKey, type ComponentName } from '@mistora/ui/catalog'
import { name, peerDependencies } from '../package.json'
import { businessApi } from './api/business'
import { controlsApi } from './api/controls'
import { feedbackApi } from './api/feedback'
import { foundationApi } from './api/foundation'
import { interactionApi } from './api/interaction'
import { performanceApi } from './api/performance'

export const installCommand = `npm install ${name} vue@${peerDependencies.vue} ant-design-vue@${peerDependencies['ant-design-vue']}`
export type Page = ComponentKey
export type View = 'components' | 'start' | Page
export const pageKeys = componentCatalog.map(entry => entry.key)

const icons: Record<ComponentName, LucideIcon> = {
  MistProvider: Layers, GlassCard: Boxes, Button: MousePointer2, Tag, Badge: BellDot, Avatar: CircleUserRound,
  Input: TextCursorInput, InputNumber: Hash, Select: ListFilter, Switch: ToggleRight, Checkbox: SquareCheckBig,
  RadioGroup: CircleDot, DatePicker: CalendarDays, RangePicker: CalendarRange, TimePicker: Clock3,
  Slider: SlidersVertical, Cascader: Waypoints, Progress: Percent, Statistic: ChartNoAxesColumn, Empty: Inbox,
  Skeleton: RectangleEllipsis, Tabs: PanelsTopLeft, Pagination: ListOrdered, Steps: Footprints,
  Alert: TriangleAlert, Tooltip: MessageCircleQuestion, Popover: MessageSquareText, Popconfirm: CircleCheck,
  Modal: PanelTop, Drawer: PanelRight, Spin: LoaderCircle, Message: MessageSquareText, Notification: Bell,
  ProTable: PanelsRightBottom, ProForm: SlidersHorizontal, ProSearch: Search, ProDescriptions: FileText,
  ProUpload: Upload, PermissionButton: Lock, StatusTag: ListChecks, CopyText: Copy, GlassNav: Dock,
  Spotlight: Command, SortableGrid: LayoutGrid, NumberFlip: Binary, VirtualList: List, VirtualTable: Table2,
  VirtualTree: ListTree, VirtualSelect: ChevronDown, VirtualMasonry: Columns3,
}
const tones: Record<ComponentCategory, string> = {
  基础组件: 'blue', 表单录入: 'violet', 数据展示: 'cyan', 导航组件: 'blue',
  反馈组件: 'violet', 业务组件: 'cyan', 玻璃交互: 'violet', 虚拟滚动: 'blue',
}
type ApiRow = readonly [string, string, string, string]
const api: Record<ComponentName, readonly ApiRow[]> = {
  ...foundationApi, ...controlsApi, ...feedbackApi, ...businessApi, ...interactionApi, ...performanceApi,
}

// 源码页和运行页来自同一个 SFC，不手写第二份容易过期的示例。
const sources = import.meta.glob<string>('./examples/*.vue', { query: '?raw', import: 'default', eager: true })
export const examplePath = (name: ComponentName) => `./examples/${name}.vue`
function buildDoc(entry: (typeof componentCatalog)[number]) {
  const source = sources[examplePath(entry.name)]
  if (!source) throw new Error(`缺少 ${entry.name} 的交互示例`)
  return {
    ...entry, icon: icons[entry.name], tone: tones[entry.category], api: api[entry.name],
    // 示例的局部样式只用标准 CSS，复制到宿主项目时无需安装 Sass。
    code: source.trim()
      .replace('<script setup lang="ts">', `$&\nimport '@mistora/ui/style.css'`)
      .replace('<style scoped lang="scss">', '<style scoped>'),
  }
}
export const pages = Object.fromEntries(
  componentCatalog.map(entry => [entry.key, buildDoc(entry)]),
) as Record<Page, ReturnType<typeof buildDoc>>

export const quickStart = `<script setup lang="ts">
import { ref } from 'vue'
import { MistProvider, GlassCard, Button } from '@mistora/ui'
import '@mistora/ui/style.css'

const dark = ref(false)
</script>

<template>
  <MistProvider :mode="dark ? 'dark' : 'light'">
    <GlassCard style="padding: 24px">
      <Button type="primary" @click="dark = !dark">切换主题</Button>
    </GlassCard>
  </MistProvider>
</template>`
