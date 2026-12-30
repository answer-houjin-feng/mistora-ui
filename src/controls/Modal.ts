import { Modal as AntModal } from 'ant-design-vue'
import { adapt, type MistControl } from './adapt'

export const Modal: MistControl<typeof AntModal> = /* @__PURE__ */ adapt('Modal', AntModal, 'wrapClassName')
