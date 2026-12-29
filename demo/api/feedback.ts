export const feedbackApi = {
  Message: [
    ['v-model:open', 'boolean', 'false', '展示消息；自动关闭后同步为 false'],
    ['content / 默认插槽', 'string / 插槽', '—', '消息正文，插槽优先'],
    ['type', 'info | success | warning | error | loading', 'info', '提示图标与状态'],
    ['duration', 'number', '3', '自动关闭秒数；设为 0 后需从外部关闭'],
    ['click / close', '事件', '—', '点击消息 / 消息自动关闭'],
  ],
  Notification: [
    ['v-model:open', 'boolean', 'false', '控制通知；自动关闭或点击关闭按钮后回写 false'],
    ['message', 'string', '必填', '通知标题'],
    ['description / 默认插槽', 'string / 插槽', '—', '通知内容，插槽优先'],
    ['placement', 'NotificationPlacement', 'topRight', '通知的位置，例如 bottomLeft'],
    ['type', 'info | success | warning | error', '—', '可选的状态图标'],
    ['duration', 'number', '4.5', '自动关闭秒数；0 表示持续显示'],
    ['action', '插槽', '—', '通知内的操作，例如确认按钮'],
    ['click / close', '事件', '—', '点击通知 / 通知自行关闭'],
  ],
} as const
