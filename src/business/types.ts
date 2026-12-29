import type { ProFormField, ProFormValues } from '../types'

export type ProSearchField = ProFormField
export type ProSearchValues = ProFormValues

export interface ProSearchProps {
  fields: readonly ProSearchField[]
  modelValue?: ProSearchValues
  collapsed?: boolean
  collapsedCount?: number
  loading?: boolean
  searchText?: string
  resetText?: string
}

export interface ProDescriptionsField {
  key: string
  label: string
}

export interface ProDescriptionsProps {
  fields: readonly ProDescriptionsField[]
  data: object
  emptyText?: string
}

export interface ProUploadProps {
  modelValue?: readonly File[]
  accept?: string
  maxCount?: number
  maxSize?: number
  disabled?: boolean
}

export interface ProUploadError {
  file: File
  reason: 'type' | 'size' | 'count'
  message: string
}

export interface PermissionButtonProps {
  allowed?: boolean
  deniedBehavior?: 'disable' | 'hide'
  deniedText?: string
  disabled?: boolean
}

export type StatusTagTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface StatusTagItem {
  label: string
  tone?: StatusTagTone
}

export interface StatusTagProps {
  status?: string | number | null
  statuses: Readonly<Partial<Record<string | number, StatusTagItem>>>
  fallback?: string
}

export type CopyTextError = 'unavailable' | 'rejected'

export interface CopyTextProps {
  text: string
  disabled?: boolean
  copyLabel?: string
}
