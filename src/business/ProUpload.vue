<script setup lang="ts">
import { computed, ref, shallowRef, useId, watch } from 'vue'
import type { ProUploadError, ProUploadProps } from './types'

const props = defineProps<ProUploadProps>()
const emit = defineEmits<{
  'update:modelValue': [files: File[]]
  reject: [errors: ProUploadError[]]
}>()

const input = ref<HTMLInputElement>()
const hintId = useId()
const localFiles = shallowRef<readonly File[]>([])
const errors = shallowRef<ProUploadError[]>([])
const dragDepth = ref(0)
const files = computed(() => props.modelValue ?? localFiles.value)
const acceptedTypes = computed(() => (props.accept ?? '').toLowerCase().split(',').map((type) => type.trim()).filter(Boolean))
const countLimit = computed(() => normalizeLimit(props.maxCount))
const sizeLimit = computed(() => normalizeLimit(props.maxSize))
const hint = computed(() => [
  '仅在本地选择，不会自动上传',
  acceptedTypes.value.length && `格式：${acceptedTypes.value.join('、')}`,
  Number.isFinite(countLimit.value) && `最多 ${countLimit.value} 个`,
  Number.isFinite(sizeLimit.value) && `单个文件不超过 ${formatSize(sizeLimit.value)}`,
].filter(Boolean).join(' · '))

watch(() => props.disabled, () => { dragDepth.value = 0 })

function normalizeLimit(limit: number | undefined) {
  return typeof limit === 'number' && Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : Infinity
}

function formatSize(size: number) {
  return size < 1024 ? `${size} B` : `${new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(size / 1024)} KB`
}

function accepts(file: File) {
  const name = file.name.toLowerCase()
  const mime = file.type.toLowerCase()
  return !acceptedTypes.value.length || acceptedTypes.value.some((type) => {
    if (type.startsWith('.')) return name.endsWith(type)
    if (type.endsWith('/*')) return mime.startsWith(type.slice(0, -1))
    return mime === type
  })
}

function checkFile(file: File, currentCount: number): ProUploadError | undefined {
  if (!accepts(file)) return { file, reason: 'type', message: '不支持此文件格式' }
  if (file.size > sizeLimit.value) return { file, reason: 'size', message: `文件超过 ${formatSize(sizeLimit.value)}` }
  if (currentCount >= countLimit.value) return { file, reason: 'count', message: `最多选择 ${countLimit.value} 个文件` }
}

function writeFiles(next: File[]) {
  localFiles.value = next
  emit('update:modelValue', next)
}

function addFiles(incoming: FileList | null | undefined) {
  if (props.disabled || !incoming?.length) return
  const next = [...files.value]
  const rejected: ProUploadError[] = []
  for (const file of Array.from(incoming)) {
    const error = checkFile(file, next.length)
    if (error) rejected.push(error)
    else next.push(file)
  }
  errors.value = rejected
  if (next.length !== files.value.length) writeFiles(next)
  if (rejected.length) emit('reject', rejected)
}

function removeFile(index: number) {
  if (props.disabled) return
  writeFiles(files.value.filter((_, position) => position !== index))
}

function onInputChange(event: Event) {
  const element = event.currentTarget as HTMLInputElement
  addFiles(element.files)
  element.value = ''
}

function onDragEnter(event: DragEvent) {
  if (!props.disabled && event.dataTransfer?.types.includes('Files')) dragDepth.value += 1
}

function onDragLeave() {
  dragDepth.value = Math.max(0, dragDepth.value - 1)
}

function onDrop(event: DragEvent) {
  dragDepth.value = 0
  addFiles(event.dataTransfer?.files)
}
</script>

<template>
  <div class="mist-pro-upload">
    <input ref="input" type="file" hidden :multiple="countLimit !== 1" :accept="accept" :disabled="disabled" @change="onInputChange" />
    <button
      type="button"
      class="mist-pro-upload-zone"
      :class="{ 'mist-pro-upload-dragging': dragDepth > 0 }"
      :aria-describedby="hintId"
      :disabled="disabled"
      @click="input?.click()"
      @dragenter.prevent="onDragEnter"
      @dragleave="onDragLeave"
      @dragover.prevent
      @drop.prevent="onDrop"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 16V4m-4 4 4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </svg>
      <span>选择文件或拖到这里</span>
    </button>
    <p :id="hintId" class="mist-pro-upload-hint">{{ hint }}</p>
    <ul v-if="files.length" class="mist-pro-upload-files" aria-label="已选文件">
      <li v-for="(file, index) in files" :key="`${file.name}:${file.lastModified}:${index}`">
        <span>{{ file.name }}</span>
        <small>{{ formatSize(file.size) }}</small>
        <button type="button" :disabled="disabled" :aria-label="`移除 ${file.name}`" @click="removeFile(index)">移除</button>
      </li>
    </ul>
    <div aria-live="polite" aria-atomic="true">
      <ul v-if="errors.length" class="mist-pro-upload-errors" aria-label="未接受的文件">
        <li v-for="({ file, message }, index) in errors" :key="index">{{ file.name }}：{{ message }}</li>
      </ul>
    </div>
  </div>
</template>
