<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Brush, Check, ChevronRight, Code2, Command, ExternalLink, Home, Layers3, Menu, Moon, Palette, Search, SlidersHorizontal, Sun, X, LayoutGrid } from '@lucide/vue'
import { GlassCard, MistProvider } from '../src'
import CodeBlock from './CodeBlock.vue'
import { installCommand, pageKeys, pages, quickStart } from './content'
import type { Page, View } from './content'
import { accentPresets as presets, type ThemeMode } from './site/theme'
import type { DocsPreferences } from './site/state'
import { adminTemplateUrl } from './site/meta'
import './style.scss'

const props = defineProps<{ view: View; preferences: DocsPreferences; playgroundHref: string }>()
const mode = defineModel<ThemeMode>('mode', { required: true })

const Playground = defineAsyncComponent(() => import('./Playground.vue'))
const markUrl = `${import.meta.env.BASE_URL}mistora.svg`
const groups = new Map<string, Page[]>()
for (const key of pageKeys) {
  const { category } = pages[key]
  const keys = groups.get(category)
  if (keys) keys.push(key)
  else groups.set(category, [key])
}
const sections = Array.from(groups, ([label, keys], index) => ({
  label, keys, id: `component-group-${index}`,
}))
const kinds = { mistora: 'Mistora 增强', ant: 'Ant 适配' } as const
const { accent, glass, catalogQuery, category, kind, openGroups } = props.preferences
const mobileNav = ref(false)
const tab = ref<'preview' | 'code'>('preview')
const navQuery = ref('')
if (!openGroups.value.size && sections[0]) openGroups.value.add(sections[0].label)
const navInput = ref<HTMLInputElement>()
const catalogInput = ref<HTMLInputElement>()
const navScroller = ref<HTMLElement>()
const menuButton = ref<HTMLButtonElement>()
const toSearchText = (text: string) => text.normalize('NFKC').toLowerCase()
const searchIndex = new Map(pageKeys.map((key) => {
  const { name, label, category, kind, description } = pages[key]
  return [key, toSearchText(`${key} ${name} ${label} ${description} ${category} ${kinds[kind]}`)] as const
}))
const tokens = (input: string) => toSearchText(input).trim().split(/\s+/).filter(Boolean)
const navTokens = computed(() => tokens(navQuery.value))
const catalogTokens = computed(() => tokens(catalogQuery.value))
const matches = (key: Page, words: string[]) => words.every((word) => searchIndex.get(key)?.includes(word))
const groupMatches = (include: (key: Page) => boolean) =>
  sections.map((group) => ({ ...group, keys: group.keys.filter(include) })).filter((group) => group.keys.length)
const navResults = computed(() => groupMatches((key) => matches(key, navTokens.value)))
const catalogResults = computed(() => groupMatches((key) =>
  (!category.value || pages[key].category === category.value) &&
  (!kind.value || pages[key].kind === kind.value) && matches(key, catalogTokens.value),
))
const resultCount = computed(() => catalogResults.value.reduce((sum, group) => sum + group.keys.length, 0))
const isFiltered = computed(() => !!(catalogTokens.value.length || category.value || kind.value))
const isGroupOpen = (label: string) => !!navTokens.value.length || openGroups.value.has(label)
const toggleGroup = (label: string) => {
  if (openGroups.value.has(label)) openGroups.value.delete(label)
  else openGroups.value.add(label)
}
const view = computed(() => props.view)
const pageKey = computed(() => view.value !== 'components' && view.value !== 'start' ? view.value : null)
const page = computed(() => pageKey.value ? pages[pageKey.value] : null)
const adjacent = computed(() => {
  if (!pageKey.value) return {}
  const index = pageKeys.indexOf(pageKey.value)
  return { previous: pageKeys[index - 1], next: pageKeys[index + 1] }
})
const viewTitle = computed(() => page.value?.name ?? (view.value === 'start' ? '快速开始' : '组件目录'))
const showActiveNav = async () => {
  if (page.value) openGroups.value.add(page.value.category)
  await nextTick()
  const list = navScroller.value
  const active = list?.querySelector<HTMLElement>('a[aria-current="page"]')
  if (!list || !active) return
  const viewport = list.getBoundingClientRect()
  const item = active.getBoundingClientRect()
  if (item.top < viewport.top || item.bottom > viewport.bottom) {
    list.scrollTop += item.top - viewport.top - (viewport.height - item.height) / 2
  }
}
const syncView = () => {
  mobileNav.value = false
  navQuery.value = ''
  tab.value = 'preview'
  void showActiveNav()
}
const toggleMode = () => { mode.value = mode.value === 'light' ? 'dark' : 'light' }
const toggleMobileNav = async () => {
  mobileNav.value = !mobileNav.value
  if (mobileNav.value) {
    await showActiveNav()
    navInput.value?.focus({ preventScroll: true })
  }
}
const openFirstResult = (event: KeyboardEvent, results: typeof sections) => {
  if (event.isComposing) return
  const key = results[0]?.keys[0]
  if (!key) return
  event.preventDefault()
  if (view.value === key && mobileNav.value) {
    mobileNav.value = false
    menuButton.value?.focus()
  } else {
    window.location.hash = key
  }
}
const resetCatalog = () => {
  catalogQuery.value = ''
  category.value = ''
  kind.value = ''
  catalogInput.value?.focus()
}
const handleShortcuts = async (event: KeyboardEvent) => {
  if (event.isComposing || event.defaultPrevented) return
  const target = event.target
  if (event.key === 'Escape' && mobileNav.value) {
    mobileNav.value = false
    menuButton.value?.focus()
    return
  }
  if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
  event.preventDefault()
  if (mobileNav.value) navInput.value?.focus()
  else if (catalogInput.value) catalogInput.value.focus()
  else if (menuButton.value?.offsetWidth) await toggleMobileNav()
  else navInput.value?.focus()
}

watch(view, syncView)
onMounted(() => {
  window.addEventListener('keydown', handleShortcuts)
  void showActiveNav()
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleShortcuts)
})
</script>

<template>
  <MistProvider :mode="mode" :accent="accent" :glass="glass" class="docs-root">
    <div class="wallpaper" aria-hidden="true"><div /><div /><div /></div>
    <a class="skip-link" href="#docs-content" @click.prevent="($refs.content as HTMLElement)?.focus()">跳到内容</a>
    <div class="docs-layout">
      <div v-if="mobileNav" class="nav-cover" aria-hidden="true" @click="mobileNav = false" />
      <aside id="docs-navigation" class="sidebar" :class="{ 'is-open': mobileNav }">
        <div class="sidebar-header">
          <a class="brand" href="#home" @click="mobileNav = false">
            <img :src="markUrl" width="42" height="42" alt="" />
            <span><strong>Mistora UI</strong><small>组件库文档</small></span>
          </a>
          <button type="button" class="icon-button drawer-close" aria-label="关闭导航" @click="mobileNav = false; menuButton?.focus()"><X :size="17" /></button>
        </div>
        <div class="search-field sidebar-search" role="search" aria-label="导航搜索">
          <Search :size="15" aria-hidden="true" />
          <input ref="navInput" v-model="navQuery" type="search" autocomplete="off" aria-label="查找导航组件" placeholder="查找组件" @keydown.enter="openFirstResult($event, navResults)" />
          <button v-if="navQuery" type="button" class="search-clear" aria-label="清空导航搜索" @click="navQuery = ''; navInput?.focus()"><X :size="15" /></button>
          <kbd v-else-if="view !== 'components'" aria-hidden="true">/</kbd>
        </div>
        <nav ref="navScroller" class="side-nav" aria-label="文档导航">
          <div class="nav-group">
            <span class="nav-label">指南</span>
            <a href="#home" @click="mobileNav = false"><Home :size="17" /><span>首页</span></a>
            <a href="#components" :aria-current="view === 'components' ? 'page' : undefined" @click="mobileNav = false"><LayoutGrid :size="17" /><span>组件目录</span></a>
            <a href="#start" :aria-current="view === 'start' ? 'page' : undefined" @click="mobileNav = false"><BookOpen :size="17" /><span>快速开始</span></a>
            <a :href="playgroundHref" @click="mobileNav = false"><SlidersHorizontal :size="17" /><span>在线试用</span></a>
            <a :href="adminTemplateUrl" target="_blank" rel="noopener noreferrer" aria-label="管理端模板（GitHub，新窗口打开）" @click="mobileNav = false"><ExternalLink :size="17" /><span>管理端模板</span></a>
          </div>
          <div class="nav-caption"><span>组件索引</span><span>{{ pageKeys.length }}</span></div>
          <div v-if="page && pageKey && navTokens.length && !matches(pageKey, navTokens)" class="nav-group nav-current">
            <a :href="`#${pageKey}`" aria-current="page" @click="navQuery = ''"><component :is="page.icon" :size="15" /><span>{{ page.name }}</span></a>
          </div>
          <div v-for="section in navResults" :key="section.id" class="nav-group nav-category">
            <div v-if="navTokens.length" class="nav-category-label"><span>{{ section.label }}</span><small>{{ section.keys.length }}</small></div>
            <button
              v-else
              type="button"
              class="nav-category-label"
              :aria-expanded="isGroupOpen(section.label)"
              :aria-controls="section.id"
              @click="toggleGroup(section.label)"
            ><ChevronRight :size="14" aria-hidden="true" /><span>{{ section.label }}</span><small>{{ section.keys.length }}</small></button>
            <div :id="section.id" class="nav-category-items" :hidden="!isGroupOpen(section.label)">
              <template v-if="isGroupOpen(section.label)">
                <a v-for="key in section.keys" :key="key" :href="`#${key}`" :aria-current="view === key ? 'page' : undefined" @click="mobileNav = false">
                  <component :is="pages[key].icon" :size="15" /><span>{{ pages[key].name }}</span>
                </a>
              </template>
            </div>
          </div>
          <p v-if="!navResults.length" class="nav-empty" role="status">没有匹配的组件</p>
        </nav>
        <div class="sidebar-footer"><span class="footer-dot" /><span>开源组件库</span><span class="footer-license">MIT</span></div>
      </aside>

      <div class="docs-main">
        <header class="topbar">
          <button ref="menuButton" type="button" class="icon-button mobile-menu" :aria-expanded="mobileNav" aria-controls="docs-navigation" :aria-label="mobileNav ? '关闭导航' : '打开导航'" @click="toggleMobileNav">
            <X v-if="mobileNav" :size="20" /><Menu v-else :size="20" />
          </button>
          <div class="breadcrumb"><a href="#components">文档</a><ChevronRight :size="14" /><strong>{{ viewTitle }}</strong></div>
          <div class="topbar-actions">
            <div class="tech-label"><span /> Vue 3.5</div>
            <button type="button" class="icon-button theme-button" :aria-label="mode === 'light' ? '切换深色主题' : '切换浅色主题'" :title="mode === 'light' ? '切换深色主题' : '切换浅色主题'" @click="toggleMode">
              <Sun v-if="mode === 'light'" :size="18" /><Moon v-else :size="18" />
            </button>
          </div>
        </header>

        <main id="docs-content" ref="content" class="content" tabindex="-1">
          <div v-if="view === 'components'" key="components" class="route-view">
            <GlassCard class="appearance">
              <div class="appearance-heading"><span class="tile-icon tone-blue"><Palette :size="20" /></span><div><strong>外观调色板</strong><p>即时调整整个文档的主题</p></div></div>
              <div class="appearance-controls">
                <div class="segmented" aria-label="主题模式">
                  <button type="button" :aria-pressed="mode === 'light'" @click="mode = 'light'"><Sun :size="15" /> 浅色</button>
                  <button type="button" :aria-pressed="mode === 'dark'" @click="mode = 'dark'"><Moon :size="15" /> 深色</button>
                </div>
                <div class="swatches" aria-label="强调色">
                  <button v-for="preset in presets" :key="preset.color" type="button" :style="{ '--swatch': preset.color }" :title="preset.name" :aria-label="preset.name" :aria-pressed="accent === preset.color" @click="accent = preset.color"><Check v-if="accent === preset.color" :size="13" /></button>
                </div>
                <button class="glass-toggle" type="button" role="switch" :aria-checked="glass" @click="glass = !glass"><span class="glass-track" /><span>玻璃效果</span></button>
              </div>
            </GlassCard>

            <section class="catalog" aria-labelledby="catalog-title">
              <div class="section-heading">
                <div><div class="eyebrow section-kicker">COMPONENTS</div><h1 id="catalog-title">组件目录</h1></div>
                <span class="catalog-count" role="status"><strong>{{ resultCount }}</strong> / {{ pageKeys.length }} 项</span>
              </div>
              <div class="catalog-controls">
                <div class="catalog-searchline">
                  <div class="search-field catalog-search" role="search" aria-label="目录搜索">
                    <Search :size="18" aria-hidden="true" />
                    <input ref="catalogInput" v-model="catalogQuery" type="search" autocomplete="off" aria-label="搜索组件目录" placeholder="搜索组件，如表格或 Button" @keydown.enter="openFirstResult($event, catalogResults)" />
                    <button v-if="catalogQuery" type="button" class="search-clear" aria-label="清空目录搜索" @click="catalogQuery = ''; catalogInput?.focus()"><X :size="17" /></button>
                    <kbd v-else aria-hidden="true">/</kbd>
                  </div>
                  <div class="catalog-kinds" role="group" aria-label="组件类型">
                    <button v-for="(label, value) in kinds" :key="value" type="button" class="kind-tag" :class="`kind-${value}`" :aria-pressed="kind === value" @click="kind = kind === value ? '' : value">{{ label }}</button>
                  </div>
                </div>
                <div class="category-filters" role="group" aria-label="组件分类">
                  <button type="button" :aria-pressed="category === ''" @click="category = ''">全部分类</button>
                  <button v-for="section in sections" :key="section.id" type="button" :aria-pressed="category === section.label" @click="category = section.label">{{ section.label }}</button>
                </div>
              </div>
              <div v-if="!resultCount" class="catalog-empty">
                <Search :size="23" aria-hidden="true" /><strong>没有匹配的组件</strong>
                <button class="outline-button" type="button" @click="resetCatalog">清除筛选</button>
              </div>
              <div v-else class="catalog-results">
                <section v-for="group in catalogResults" :key="group.id" class="catalog-group" :aria-labelledby="`catalog-${group.id}`">
                  <div class="catalog-group-heading">
                    <h3 :id="`catalog-${group.id}`">{{ group.label }}</h3>
                    <span>{{ group.keys.length }} 项</span>
                  </div>
                  <div class="catalog-grid">
                    <a v-for="key in group.keys" :key="key" class="catalog-link" :href="`#${key}`">
                      <span class="tile-icon" :class="`tone-${pages[key].tone}`"><component :is="pages[key].icon" :size="16" /></span>
                      <span class="catalog-entry"><strong>{{ pages[key].name }}</strong><small>{{ pages[key].label }}</small></span>
                      <span class="kind-tag" :class="`kind-${pages[key].kind}`">{{ kinds[pages[key].kind] }}</span>
                      <ArrowUpRight class="tile-arrow" :size="14" aria-hidden="true" />
                    </a>
                  </div>
                </section>
                <button v-if="isFiltered" class="outline-button clear-filters" type="button" @click="resetCatalog">清除筛选</button>
              </div>
            </section>
          </div>

          <div v-else-if="view === 'start'" key="start" class="route-view document-view">
            <a class="back-link" href="#components"><ArrowLeft :size="15" /> 返回组件目录</a>
            <div class="doc-heading"><span class="tile-icon tone-blue"><BookOpen :size="24" /></span><div class="eyebrow section-kicker">GETTING STARTED</div><h1>快速开始</h1><p>安装组件库、引入样式，然后用主题容器包裹你的应用。</p></div>
            <GlassCard class="doc-card start-card">
              <div class="doc-step"><span>01</span><div><h2>从 npm 安装</h2><p>在项目根目录运行下方命令。如果已安装兼容版本的 Vue 和 Ant Design Vue，只需运行 <code>npm install @mistora/ui</code>。</p></div><Command :size="22" /></div>
              <CodeBlock :code="installCommand" language="目标项目 · 终端" />
              <div class="doc-step"><span>02</span><div><h2>引入样式与组件</h2><p>只须引入一次全量样式，再按需导入组件。可将此示例复制到项目的 <code>App.vue</code>。</p></div><Layers3 :size="22" /></div>
              <CodeBlock :code="quickStart" />
            </GlassCard>
            <a class="next-link" href="#provider">下一节：主题容器 <ArrowRight :size="17" /></a>
          </div>

          <div v-else-if="page && pageKey" :key="pageKey" class="route-view document-view">
            <a class="back-link" href="#components"><ArrowLeft :size="15" /> 返回组件目录</a>
            <div class="doc-heading">
              <span class="tile-icon" :class="`tone-${page.tone}`"><component :is="page.icon" :size="24" /></span>
              <div class="doc-meta"><span class="eyebrow section-kicker">{{ page.category }} / {{ page.label }}</span><span class="kind-tag" :class="`kind-${page.kind}`">{{ kinds[page.kind] }}</span></div>
              <h1>{{ page.name }}</h1><p>{{ page.description }}</p>
            </div>
            <GlassCard class="doc-card playground">
              <div class="playground-header">
                <div><span class="preview-live-dot" /><strong>交互示例</strong></div>
                <div class="segmented" aria-label="示例视图">
                  <button type="button" :aria-pressed="tab === 'preview'" @click="tab = 'preview'"><Brush :size="15" /> 预览</button>
                  <button type="button" :aria-pressed="tab === 'code'" @click="tab = 'code'"><Code2 :size="15" /> 代码</button>
                </div>
              </div>
              <div class="playground-content">
                <div v-show="tab === 'preview'" class="playground-preview"><Playground :page="pageKey" /></div>
                <CodeBlock v-if="tab === 'code'" :code="page.code" />
              </div>
            </GlassCard>
            <section class="api-section" aria-labelledby="api-title">
              <div class="section-heading"><div><div class="eyebrow section-kicker">REFERENCE</div><h2 id="api-title">接口参考</h2></div><ArrowDownRight :size="20" /></div>
              <GlassCard class="api-card">
                <table><thead><tr><th scope="col">属性 / 接口</th><th scope="col">类型</th><th scope="col">默认值</th><th scope="col">说明</th></tr></thead>
                  <tbody><tr v-for="[name, type, initial, description] in page.api" :key="name"><th scope="row"><code>{{ name }}</code></th><td><code>{{ type }}</code></td><td>{{ initial }}</td><td>{{ description }}</td></tr></tbody>
                </table>
              </GlassCard>
            </section>
            <div class="doc-pagination">
              <a v-if="adjacent.previous" class="next-link" :href="`#${adjacent.previous}`"><ArrowLeft :size="17" /> {{ pages[adjacent.previous].name }}</a>
              <a v-if="adjacent.next" class="next-link" :href="`#${adjacent.next}`">{{ pages[adjacent.next].name }} <ArrowRight :size="17" /></a>
            </div>
          </div>
          <footer class="main-footer"><span>Mistora UI</span><span>MIT 许可 · 基于 Vue 3 和 Ant Design Vue</span></footer>
        </main>
      </div>
    </div>
  </MistProvider>
</template>
