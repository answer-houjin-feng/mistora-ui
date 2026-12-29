import type { FormItemProps, TableProps } from 'ant-design-vue'

export interface MistProviderProps {
  mode?: 'light' | 'dark'
  accent?: string
  glass?: boolean
  blur?: number
  opacity?: number
}

export type MistRowKey<T> = (keyof T & string) | ((record: T, index: number) => string | number)

export interface VirtualColumn {
  title: string
  dataIndex: string
  key?: string
  width?: number
  align?: 'left' | 'right' | 'center'
}

export interface VirtualListProps<T> {
  items: readonly T[]
  height?: number
  rowHeight?: number
  overscan?: number
  itemKey?: MistRowKey<T>
}

export interface VirtualTableProps<T> {
  dataSource: readonly T[]
  columns: readonly VirtualColumn[]
  rowKey?: MistRowKey<T>
  height?: number
  rowHeight?: number
  overscan?: number
}

// 类型沿用原表格；运行时仍通过 $attrs 原样传递，避免声明后被 Vue 消费。
export interface ProTableProps extends /* @vue-ignore */ Omit<TableProps, 'title'> {
  title?: string | TableProps['title']
}

export type ProFormValue = string | number | boolean | null | undefined
export type ProFormValues = Record<string, ProFormValue>
export type ProFormRule = Exclude<NonNullable<FormItemProps['rules']>, unknown[]>

export interface ProFormField {
  name: string
  label: string
  type?: 'input' | 'password' | 'textarea' | 'select' | 'number' | 'switch'
  placeholder?: string
  options?: { label: string; value: string | number }[]
  required?: boolean
  rules?: ProFormRule[]
  disabled?: boolean
}

export interface ProFormProps {
  fields: readonly ProFormField[]
  modelValue?: ProFormValues
  layout?: 'horizontal' | 'vertical' | 'inline'
  submitText?: string
  resetText?: string
  loading?: boolean
}

