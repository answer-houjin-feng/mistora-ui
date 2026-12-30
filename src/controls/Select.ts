import { Select as AntSelect } from 'ant-design-vue'
import { adapt, type MistControl } from './adapt'

export const Select: MistControl<typeof AntSelect> = /* @__PURE__ */ adapt('Select', AntSelect, 'popupClassName')
