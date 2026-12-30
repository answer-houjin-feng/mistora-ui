import { Button, Empty, Input, Select } from 'ant-design-vue'
import type { Component } from 'vue'
// 直接引用库导出的同一批实例，避免把整组适配器带进首页。
import { Button as MistButton } from '../../../src/controls/Button'
import { Empty as MistEmpty } from '../../../src/controls/Empty'
import { Input as MistInput } from '../../../src/controls/Input'
import { Select as MistSelect } from '../../../src/controls/Select'
import type { DemoKit } from './orders'

export { default as MistProvider } from '../../../src/MistProvider.vue'
export { default as GlassCard } from '../../../src/GlassCard.vue'
export { default as StatusTag } from '../../../src/business/StatusTag.vue'

interface OrderControls {
  Button: Component
  Empty: Component
  Input: Component
  Select: Component
}

export const orderControls: Record<DemoKit, OrderControls> = {
  ant: { Button, Empty, Input, Select },
  mist: { Button: MistButton, Empty: MistEmpty, Input: MistInput, Select: MistSelect },
}
