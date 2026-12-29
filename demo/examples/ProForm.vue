<script setup lang="ts">
import { ref } from 'vue'
import { ProForm, type ProFormField, type ProFormValues } from '@mistora/ui'

const fields: ProFormField[] = [
  { name: 'name', label: '项目名称', placeholder: '例如：品牌设计', required: true },
  { name: 'owner', label: '负责人邮箱', placeholder: 'name@example.com',
    rules: [{ type: 'email', message: '请输入有效的邮箱地址' }] },
  { name: 'priority', label: '优先级', type: 'select', placeholder: '选择优先级',
    options: [{ label: '普通', value: 'normal' }, { label: '高', value: 'high' }] },
  { name: 'notify', label: '邮件通知', type: 'switch' },
]
const values = ref<ProFormValues>({})
const saved = ref<ProFormValues>()
</script>

<template>
  <div class="form-play">
    <ProForm v-model="values" :fields="fields" submit-text="保存项目" @finish="saved = $event" @reset="saved = undefined" />
    <div v-if="saved" role="status" class="form-success">已保存「{{ saved.name }}」</div>
  </div>
</template>
