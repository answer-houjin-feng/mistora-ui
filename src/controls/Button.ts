import { Button as AntButton } from 'ant-design-vue'
import { adapt, type MistControl } from './adapt'

export const Button: MistControl<typeof AntButton> = /* @__PURE__ */ adapt('Button', AntButton)
