import { Empty as AntEmpty } from 'ant-design-vue'
import { adapt, type MistControl } from './adapt'

export const Empty: MistControl<typeof AntEmpty> = /* @__PURE__ */ adapt('Empty', AntEmpty)
