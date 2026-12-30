<script setup lang="ts">
import { defineAsyncComponent, onMounted, onUnmounted, ref, shallowRef, watchEffect, type Component } from 'vue'
import HomeView from './site/home/HomeView.vue'
import RouteStatus from './site/RouteStatus.vue'
import { parseRoute, routeTitle, type Route } from './site/router'
import { parsePlayground } from './site/share'
import SiteFooter from './site/SiteFooter.vue'
import SiteHeader from './site/SiteHeader.vue'
import { createSiteState } from './site/state'

const lazy = (loader: () => Promise<{ default: Component }>) =>
  defineAsyncComponent({ loader, loadingComponent: RouteStatus, errorComponent: RouteStatus, delay: 150 })
const DocsView = lazy(() => import('./DocsView.vue'))
const PlaygroundView = lazy(() => import('./site/playground/PlaygroundView.vue'))

const state = createSiteState()
const { mode, playgroundHref, toggleMode, docs } = state

function readRoute(): Route {
  const next = parseRoute(window.location.hash)
  if (next.name === 'playground') {
    const shared = parsePlayground(next.query, mode.value)
    if (shared) state.apply(shared)
  }
  return next
}

const route = shallowRef<Route>(readRoute())
const content = ref<HTMLElement>()

function syncRoute() {
  const previous = route.value
  const next = readRoute()
  route.value = next
  if (previous.name === 'playground' && next.name === 'playground') return
  window.scrollTo(0, 0)
}

watchEffect(() => {
  document.title = routeTitle(route.value)
  document.documentElement.dataset.siteTheme = mode.value
})

onMounted(() => window.addEventListener('hashchange', syncRoute))
onUnmounted(() => {
  window.removeEventListener('hashchange', syncRoute)
  delete document.documentElement.dataset.siteTheme
})
</script>

<template>
  <DocsView v-if="route.name === 'docs'" v-model:mode="mode" :view="route.view" :preferences="docs" :playground-href="playgroundHref" />
  <!-- 站点外壳不包 MistProvider，保证原生 Ant 对照不受主题影响。 -->
  <div v-else class="site" :data-theme="mode">
    <a class="site-skip" href="#site-content" @click.prevent="content?.focus()">跳到内容</a>
    <SiteHeader :key="route.name" :mode="mode" :current="route.name" :playground-href="playgroundHref" @toggle-mode="toggleMode" />
    <main id="site-content" ref="content" class="site-main" tabindex="-1">
      <HomeView v-if="route.name === 'home'" :state="state" />
      <PlaygroundView v-else :state="state" />
    </main>
    <SiteFooter :playground-href="playgroundHref" />
  </div>
</template>
