export type VirtualTreeKey = string | number

export interface VirtualTreeNode {
  key: VirtualTreeKey
  label: string
  children?: readonly VirtualTreeNode[]
  disabled?: boolean
}

export interface VirtualTreeProps {
  nodes: readonly VirtualTreeNode[]
  height?: number
  rowHeight?: number
  overscan?: number
  indent?: number
}

export type VirtualSelectValue = string | number

export interface VirtualSelectOption {
  value: VirtualSelectValue
  label: string
  disabled?: boolean
}

export interface VirtualSelectProps {
  options: readonly VirtualSelectOption[]
  disabled?: boolean
  placeholder?: string
  ariaLabel?: string
  listHeight?: number
  rowHeight?: number
  overscan?: number
}

export interface VirtualMasonryProps<T> {
  items: readonly T[]
  itemKey: (item: T) => string | number
  itemHeight: (item: T, index: number) => number
  height?: number
  columns?: number
  minColumnWidth?: number
  gap?: number
  overscan?: number
}
