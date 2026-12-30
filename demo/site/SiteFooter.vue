<script setup lang="ts">
import { computed } from 'vue'
import { adminTemplateUrl, issuesUrl, licenseUrl, markUrl, npmUrl, packageLicense, packageName, packageVersion, readmeUrl, repositoryUrl } from './meta'

const props = defineProps<{ playgroundHref: string }>()
const columns = computed(() => [
  {
    title: '开始使用',
    links: [
      { label: '快速开始', href: '#start' },
      { label: '在线试用', href: props.playgroundHref },
      { label: '组件目录', href: '#components' },
      { label: '管理端模板', href: adminTemplateUrl, external: true },
    ],
  },
  {
    title: '常用组件',
    links: [
      { label: 'MistProvider', href: '#provider' },
      { label: 'ProTable', href: '#proTable' },
      { label: 'VirtualTable', href: '#table' },
    ],
  },
  {
    title: '开源',
    links: [
      { label: 'GitHub 仓库', href: repositoryUrl, external: true },
      { label: 'README', href: readmeUrl, external: true },
      { label: '问题反馈', href: issuesUrl, external: true },
      { label: 'npm 包', href: npmUrl, external: true },
    ],
  },
] as { title: string; links: { label: string; href: string; external?: boolean }[] }[])
</script>

<template>
  <footer class="site-footer">
    <div class="site-wrap">
      <div class="site-footer-main">
        <div class="site-footer-about">
          <a class="site-brand" href="#home"><img :src="markUrl" width="28" height="28" alt="" /><span>Mistora UI</span></a>
          <p>面向 Vue 3 与 Ant Design Vue 的玻璃主题、业务组件和虚拟滚动组件库。</p>
        </div>
        <nav v-for="column in columns" :key="column.title" class="site-footer-col" :aria-label="column.title">
          <h2>{{ column.title }}</h2>
          <ul>
            <li v-for="link in column.links" :key="link.label">
              <a :href="link.href" :target="link.external ? '_blank' : undefined" :rel="link.external ? 'noopener noreferrer' : undefined">{{ link.label }}</a>
            </li>
          </ul>
        </nav>
      </div>
      <div class="site-footer-legal">
        <span>© 2026 Mistora contributors · <a :href="licenseUrl" target="_blank" rel="noopener noreferrer">{{ packageLicense }} 许可</a></span>
        <span class="mono">{{ packageName }}@{{ packageVersion }}</span>
      </div>
    </div>
  </footer>
</template>
