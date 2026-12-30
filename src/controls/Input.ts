import { Input as AntInput } from 'ant-design-vue'
import { adapt, type MistControl } from './adapt'

export const Input: MistControl<typeof AntInput> = /* @__PURE__ */ adapt('Input', AntInput)
