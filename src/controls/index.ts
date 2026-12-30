import * as Ant from 'ant-design-vue'
import { adapt, type MistControl } from './adapt'

export type { MistControl }

// 静态引用和纯调用标注让消费端只打包实际使用的控件，不能遍历 Ant 命名空间批量注册。
export { Button } from './Button'
export const Tag: MistControl<typeof Ant.Tag> = /* @__PURE__ */ adapt('Tag', Ant.Tag)
export const Badge: MistControl<typeof Ant.Badge> = /* @__PURE__ */ adapt('Badge', Ant.Badge)
export const Avatar: MistControl<typeof Ant.Avatar> = /* @__PURE__ */ adapt('Avatar', Ant.Avatar)

export { Input } from './Input'
export const InputNumber: MistControl<typeof Ant.InputNumber> = /* @__PURE__ */ adapt('InputNumber', Ant.InputNumber)
export { Select } from './Select'
export const Switch: MistControl<typeof Ant.Switch> = /* @__PURE__ */ adapt('Switch', Ant.Switch)
export const Checkbox: MistControl<typeof Ant.Checkbox> = /* @__PURE__ */ adapt('Checkbox', Ant.Checkbox)
export const RadioGroup: MistControl<typeof Ant.RadioGroup> = /* @__PURE__ */ adapt('RadioGroup', Ant.RadioGroup)
export const DatePicker: MistControl<typeof Ant.DatePicker> = /* @__PURE__ */ adapt('DatePicker', Ant.DatePicker, 'popupClassName')
export const RangePicker: MistControl<typeof Ant.RangePicker> = /* @__PURE__ */ adapt('RangePicker', Ant.RangePicker, 'popupClassName')
// Ant 4.2.6 会把 popupClassName 抄到内部 dropdownClassName，开发环境因此警告一次。
// 生产构建会移除该警告；没有这个类时，时间面板无法跟随玻璃主题。
export const TimePicker: MistControl<typeof Ant.TimePicker> = /* @__PURE__ */ adapt('TimePicker', Ant.TimePicker, 'popupClassName')
export const Slider: MistControl<typeof Ant.Slider> = /* @__PURE__ */ adapt('Slider', Ant.Slider)
export const Cascader: MistControl<typeof Ant.Cascader> = /* @__PURE__ */ adapt('Cascader', Ant.Cascader, 'popupClassName')

export const Progress: MistControl<typeof Ant.Progress> = /* @__PURE__ */ adapt('Progress', Ant.Progress)
export const Statistic: MistControl<typeof Ant.Statistic> = /* @__PURE__ */ adapt('Statistic', Ant.Statistic)
export { Empty } from './Empty'
export const Skeleton: MistControl<typeof Ant.Skeleton> = /* @__PURE__ */ adapt('Skeleton', Ant.Skeleton)
export const Tabs: MistControl<typeof Ant.Tabs> = /* @__PURE__ */ adapt('Tabs', Ant.Tabs, 'popupClassName')
export const Pagination: MistControl<typeof Ant.Pagination> = /* @__PURE__ */ adapt('Pagination', Ant.Pagination)
export const Steps: MistControl<typeof Ant.Steps> = /* @__PURE__ */ adapt('Steps', Ant.Steps)

export const Alert: MistControl<typeof Ant.Alert> = /* @__PURE__ */ adapt('Alert', Ant.Alert)
export const Tooltip: MistControl<typeof Ant.Tooltip> = /* @__PURE__ */ adapt('Tooltip', Ant.Tooltip, 'overlayClassName')
export const Popover: MistControl<typeof Ant.Popover> = /* @__PURE__ */ adapt('Popover', Ant.Popover, 'overlayClassName')
export const Popconfirm: MistControl<typeof Ant.Popconfirm> = /* @__PURE__ */ adapt('Popconfirm', Ant.Popconfirm, 'overlayClassName')
export { Modal } from './Modal'
export const Drawer: MistControl<typeof Ant.Drawer> = /* @__PURE__ */ adapt('Drawer', Ant.Drawer, 'rootClassName')
export const Spin: MistControl<typeof Ant.Spin> = /* @__PURE__ */ adapt('Spin', Ant.Spin)
