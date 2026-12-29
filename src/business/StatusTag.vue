<script setup lang="ts">
import { computed } from 'vue'
import type { StatusTagItem, StatusTagProps } from './types'

const props = withDefaults(defineProps<StatusTagProps>(), { fallback: '未知状态' })
defineSlots<{ default?: (scope: { label: string; status: StatusTagProps['status']; item?: StatusTagItem }) => unknown }>()

const item = computed(() => props.status != null && Object.hasOwn(props.statuses, props.status) ? props.statuses[props.status] : undefined)
const label = computed(() => item.value?.label ?? props.fallback)
</script>

<template>
  <span class="mist-status-tag" :data-tone="item?.tone ?? 'neutral'">
    <span class="mist-status-tag-dot" aria-hidden="true" />
    <slot :label="label" :status="status" :item="item">{{ label }}</slot>
  </span>
</template>
