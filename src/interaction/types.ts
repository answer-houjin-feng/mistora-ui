export type GlassNavValue = string | number

export interface GlassNavItem {
  value: GlassNavValue
  label: string
  disabled?: boolean
}

export interface GlassNavProps {
  value?: GlassNavValue
  items: readonly GlassNavItem[]
  disabled?: boolean
  ariaLabel?: string
}

export interface SpotlightCommand {
  id: string
  label: string
  description?: string
  group?: string
  keywords?: readonly string[]
  shortcut?: string
  disabled?: boolean
}

export interface SpotlightProps {
  open?: boolean
  commands: readonly SpotlightCommand[]
  title?: string
  placeholder?: string
  maxResults?: number
}

export type SortableGridKey = string | number
export type SortableGridItemKey<T> = (item: T) => SortableGridKey

export interface SortableGridProps<T> {
  modelValue: readonly T[]
  itemKey: SortableGridItemKey<T>
  itemLabel?: (item: T) => string
  minItemWidth?: number
  disabled?: boolean
  ariaLabel?: string
}

export interface SortableGridChange<T> {
  item: T
  key: SortableGridKey
  from: number
  to: number
  items: T[]
}

export interface NumberFlipProps {
  value: number
  locale?: string
  format?: Intl.NumberFormatOptions
  duration?: number
}
