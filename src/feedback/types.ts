import type { NotificationPlacement } from 'ant-design-vue'

interface FeedbackProps {
  open?: boolean
  /** 自动关闭时间，单位秒。0 表示不自动关闭。 */
  duration?: number
}

type Status = 'info' | 'success' | 'warning' | 'error'

export interface MessageProps extends FeedbackProps {
  type?: Status | 'loading'
  content?: string
}

export interface NotificationProps extends FeedbackProps {
  type?: Status
  message: string
  description?: string
  placement?: NotificationPlacement
}
