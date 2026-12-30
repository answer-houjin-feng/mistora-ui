import type { ComponentKey } from '@mistora/ui/catalog'
import { componentInfo } from '../meta'

interface Scenario {
  title: string
  description: string
  keys: ComponentKey[]
  glyph: string
}

const scenarios: Scenario[] = [
  {
    title: '搭建业务表格页',
    description: '查询条件、列表和编辑表单都用配置生成，状态用语义化标记呈现。',
    glyph: 'M4 6h24v20H4zM4 12h24M4 19h24M12 12v14',
    keys: ['proTable', 'proSearch', 'form', 'statusTag'],
  },
  {
    title: '用指令面板直达操作',
    description: '输入关键词筛选指令，方向键选择、回车执行，常用入口交给玻璃导航。',
    glyph: 'M5 9l7 7-7 7M16 23h11',
    keys: ['spotlight', 'glassNav', 'sortableGrid'],
  },
  {
    title: '流畅浏览海量数据',
    description: '虚拟滚动只渲染视口附近的内容，适合长表格、大型目录和海量候选项。',
    glyph: 'M8 5h16M5 11h22M5 17h22M5 23h22M11 28h10',
    keys: ['table', 'list', 'virtualTree', 'virtualSelect'],
  },
  {
    title: '给现有页面换上玻璃主题',
    description: '保留 Ant Design Vue 的写法，从一个容器开始接入，同名组件按需替换。',
    glyph: 'M3 25l8-15 5 9 6-12 7 18M3 25h26',
    keys: ['provider', 'card', 'select', 'modal'],
  },
]

export const scenarioEntries = scenarios.map(({ keys, ...scenario }) => ({
  ...scenario,
  components: keys.map(componentInfo),
}))
