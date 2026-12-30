import { Card, Tag, theme } from 'ant-design-vue'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'

// 原生对照专属组件的唯一入口。Card 会连带 Tabs、Menu、Skeleton，首页只能动态引入本模块。
export interface NativeKit {
  Card: typeof Card
  Tag: typeof Tag
  theme: ThemeConfig
}

export const nativeKit: NativeKit = {
  Card,
  Tag,
  // 不传 theme 时 Ant 会回落到最近一个 Provider 写入的全局主题，所以显式固定为默认算法。
  theme: { inherit: false, algorithm: theme.defaultAlgorithm },
}
