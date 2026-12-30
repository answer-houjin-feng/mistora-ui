<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Menu, Moon, Sun, X } from '@lucide/vue'
import GithubIcon from './GithubIcon.vue'
import { adminTemplateUrl, markUrl, repositoryUrl } from './meta'
import type { ThemeMode } from './theme'

const props = defineProps<{ mode: ThemeMode; current: 'home' | 'playground'; playgroundHref: string }>()
const emit = defineEmits<{ toggleMode: [] }>()
const open = ref(false)
const menuButton = ref<HTMLButtonElement>()
const nav = ref<HTMLElement>()
const modeLabel = computed(() => props.mode === 'light' ? '切换深色主题' : '切换浅色主题')
const links = computed(() => [
  { key: 'components', label: '组件目录', href: '#components' },
  { key: 'playground', label: '在线试用', href: props.playgroundHref },
  { key: 'start', label: '快速开始', href: '#start' },
])
async function toggleMenu() {
  open.value = !open.value
  if (!open.value) return
  await nextTick()
  nav.value?.querySelector('a')?.focus({ preventScroll: true })
}
function closeOnEscape() {
  if (!open.value) return
  open.value = false
  menuButton.value?.focus()
}
</script>

<template>
  <header class="site-header" @keydown.esc="closeOnEscape">
    <div class="site-wrap site-header-bar">
      <a class="site-brand" href="#home" :aria-current="current === 'home' ? 'page' : undefined" @click="open = false">
        <img :src="markUrl" width="32" height="32" alt="" />
        <span>Mistora UI</span>
      </a>
      <nav id="site-nav" ref="nav" class="site-nav" :class="{ 'is-open': open }" aria-label="主导航">
        <a
          v-for="link in links"
          :key="link.key"
          :href="link.href"
          :aria-current="current === link.key ? 'page' : undefined"
          @click="open = false"
        >{{ link.label }}</a>
        <a :href="adminTemplateUrl" target="_blank" rel="noopener noreferrer" aria-label="管理端模板（GitHub，新窗口打开）" @click="open = false">管理端模板</a>
      </nav>
      <div class="site-tools">
        <a class="site-github" :href="repositoryUrl" target="_blank" rel="noopener noreferrer" aria-label="GitHub 源码（新窗口打开）">
          <GithubIcon /><span>GitHub</span>
        </a>
        <button type="button" class="site-icon-button" :aria-label="modeLabel" :title="modeLabel" data-action="toggle-mode" @click="emit('toggleMode')">
          <Moon v-if="mode === 'light'" :size="18" aria-hidden="true" /><Sun v-else :size="18" aria-hidden="true" />
        </button>
        <button
          ref="menuButton"
          type="button"
          class="site-icon-button site-menu-button"
          :aria-expanded="open"
          aria-controls="site-nav"
          :aria-label="open ? '关闭菜单' : '打开菜单'"
          @click="toggleMenu"
        >
          <X v-if="open" :size="19" aria-hidden="true" /><Menu v-else :size="19" aria-hidden="true" />
        </button>
      </div>
    </div>
  </header>
</template>
