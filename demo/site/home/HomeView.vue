<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { ArrowRight } from '@lucide/vue'
import KitSwitch from '../KitSwitch.vue'
import { packageVersion } from '../meta'
import { preloadNativeKit } from '../orders/native'
import OrderDemo from '../orders/OrderDemo.vue'
import type { DemoKit } from '../orders/orders'
import { useKitSwitch } from '../orders/useKitSwitch'
import type { SiteState } from '../state'
import InstallCommand from './InstallCommand.vue'
import RidgeScene from './RidgeScene.vue'
import ScenarioList from './ScenarioList.vue'

const props = defineProps<{ state: SiteState }>()
const { playground, mode, playgroundHref, setFilter, setKit } = props.state
const stage = ref<HTMLElement>()
const controls = () => [...stage.value?.querySelectorAll<HTMLElement>('.landing-float :is(input, button, a)') ?? []]

// 等待期间用户可能已在面板内操作，替换面板后把焦点还给对应控件。
async function applyKit(kit: DemoKit) {
  const active = document.activeElement
  const index = controls().indexOf(active as HTMLElement)
  const caret = active instanceof HTMLInputElement ? [active.selectionStart, active.selectionEnd] as const : undefined
  setKit(kit)
  if (index < 0) return
  await nextTick()
  const next = controls()[index]
  next?.focus({ preventScroll: true })
  if (caret && next instanceof HTMLInputElement) next.setSelectionRange(...caret)
}

const { status, select, setBusy, startPress } = useKitSwitch(() => playground.kit, applyKit)
const preload = (kit: DemoKit) => { if (kit === 'ant') preloadNativeKit() }
function retry() {
  stage.value?.querySelector<HTMLElement>('[data-kit-option="ant"]')?.focus()
  void select('ant')
}
const reload = () => window.location.reload()
const stageLabel = computed(() => {
  if (status.value === 'loading') return '正在加载原生 Ant…'
  if (status.value === 'failed') return '原生 Ant 加载失败'
  if (playground.kit === 'ant') return 'Ant Design Vue 默认样式'
  return playground.theme.glass ? 'Mistora 玻璃主题' : 'Mistora 主题（玻璃已关闭）'
})
</script>

<template>
  <div class="home">
    <section class="landing" aria-labelledby="landing-title">
      <div class="site-wrap landing-grid">
        <RidgeScene :mode="mode" />
        <div class="landing-copy">
          <a class="landing-version" href="#start"><span class="mono">v{{ packageVersion }}</span><span>Vue 3 组件库</span></a>
          <h1 id="landing-title">Mistora <span>UI</span></h1>
          <p class="landing-lead">给 Vue 后台换上玻璃主题</p>
          <p class="landing-desc">沿用 Ant Design Vue 的写法，从一个页面开始，按需引入业务组件和虚拟表格。</p>
          <div class="landing-actions">
            <a class="cta cta--primary" :href="playgroundHref" data-action="try">在线试用 <ArrowRight :size="17" aria-hidden="true" /></a>
            <a class="cta cta--ghost" href="#start">快速开始</a>
          </div>
          <InstallCommand />
        </div>
        <div ref="stage" class="landing-stage" @pointerdown.capture="startPress">
          <div class="landing-stage-bar">
            <span role="status">{{ stageLabel }}<template v-if="status === 'failed'">，<button type="button" class="stage-retry" data-action="retry-native" @click="retry">重试</button>或<button type="button" class="stage-retry" data-action="reload-native" @click="reload">刷新</button></template></span>
            <KitSwitch :model-value="playground.kit" :busy="status === 'loading' ? 'ant' : undefined" @intent="preload" @update:model-value="select" />
          </div>
          <div class="landing-float" :data-float="playground.kit">
            <OrderDemo :kit="playground.kit" :theme="playground.theme" :filter="playground.filter" :limit="3" compact @update:filter="setFilter" @busy="setBusy">
              <template #foot>
                <a class="orders-more" :href="playgroundHref">在工作台中打开 <ArrowRight :size="13" aria-hidden="true" /></a>
              </template>
            </OrderDemo>
          </div>
        </div>
      </div>
    </section>
    <ScenarioList />
  </div>
</template>
