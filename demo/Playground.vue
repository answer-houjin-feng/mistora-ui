<script setup lang="ts">
import { computed, defineAsyncComponent, type Component } from 'vue'
import { ConfigProvider } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { examplePath, pages, type Page } from './content'

const props = defineProps<{ page: Page }>()
const examples = import.meta.glob<Component>('./examples/*.vue', { import: 'default' })
const preview = computed(() => defineAsyncComponent(examples[examplePath(pages[props.page].name)]))
</script>

<template>
  <ConfigProvider :locale="zhCN">
    <component :is="preview" :key="page" />
  </ConfigProvider>
</template>
