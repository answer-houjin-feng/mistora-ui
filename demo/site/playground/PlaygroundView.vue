<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Check, Link } from '@lucide/vue'
import { useCopy } from '../clipboard'
import RidgeScene from '../home/RidgeScene.vue'
import KitSwitch from '../KitSwitch.vue'
import { registerNativeKit } from '../orders/native'
import { nativeKit } from '../orders/nativeKit'
import OrderDemo from '../orders/OrderDemo.vue'
import { clampPage, filterOrders, sampleOrders, type DemoKit } from '../orders/orders'
import type { SiteState } from '../state'
import CodePanel from './CodePanel.vue'
import { generateSfc } from './sfc'
import ThemeControls from './ThemeControls.vue'
import '../styles/playground.scss'

registerNativeKit(nativeKit)
const props = defineProps<{ state: SiteState }>()
const { playground, playgroundHref, setTheme, setFilter, setKit } = props.state

const panes: { kit: DemoKit; title: string; note: string }[] = [
  { kit: 'ant', title: '原生 Ant Design Vue', note: '默认 ConfigProvider，不受主题参数影响' },
  { kit: 'mist', title: 'Mistora', note: 'MistProvider + GlassCard + Mist 适配组件' },
]
const pageSize = 5
const page = ref(1)
const total = computed(() => filterOrders(sampleOrders, playground.filter).length)
const currentPage = computed(() => clampPage(page.value, total.value, pageSize))
watch(() => [playground.filter.status, playground.filter.keyword], () => { page.value = 1 })

const code = computed(() => generateSfc(playground.theme, playground.filter.status))
const link = computed(() => `${window.location.origin}${window.location.pathname}${playgroundHref.value}`)

// 用 replaceState 同步地址，刷新可恢复，也不会堆满浏览历史。
watch(playgroundHref, hash => {
  if (window.location.hash.startsWith('#playground') && window.location.hash !== hash) {
    window.history.replaceState(window.history.state, '', hash)
  }
}, { immediate: true })

const { status, copy, reset } = useCopy()
const linkInput = ref<HTMLInputElement>()
watch(link, reset)
async function share() {
  if (await copy(link.value)) return
  await nextTick()
  linkInput.value?.focus()
  linkInput.value?.select()
}
</script>

<template>
  <div class="lab site-wrap">
    <div class="lab-head">
      <div>
        <h1>在线主题工作台</h1>
        <p>用同一份订单对照原生 Ant Design Vue 与 Mistora。主题参数实时生效，筛选条件两边同步。</p>
      </div>
      <button type="button" class="lab-button" data-action="share" @click="share">
        <Check v-if="status === 'copied'" :size="15" aria-hidden="true" /><Link v-else :size="15" aria-hidden="true" />
        {{ status === 'copied' ? '链接已复制' : '复制分享链接' }}
      </button>
    </div>
    <div class="lab-share">
      <p class="lab-feedback" :class="{ 'is-error': status === 'failed' }" role="status">
        <template v-if="status === 'failed'">复制失败，请手动复制下方链接。</template>
        <span v-else-if="status === 'copied'" class="sr-only">分享链接已复制</span>
      </p>
      <input v-if="status === 'failed'" ref="linkInput" class="lab-share-input mono" type="text" readonly aria-label="分享链接" :value="link" @focus="($event.target as HTMLInputElement).select()" />
    </div>

    <ThemeControls :theme="playground.theme" @update:theme="setTheme" />

    <div class="lab-compare">
      <div v-if="playground.kit === 'ant'" class="lab-hint" role="note">
        <span>当前显示原生 Ant，主题调整只在 Mistora 中生效。</span>
        <button type="button" class="lab-button" data-action="show-mist" @click="setKit('mist')">查看 Mistora 效果</button>
      </div>
      <div class="lab-switcher">
        <KitSwitch :model-value="playground.kit" label="选择要查看的版本" @update:model-value="setKit" />
      </div>

      <div class="lab-panes" :data-active="playground.kit">
        <section
          v-for="pane in panes"
          :key="pane.kit"
          class="lab-pane"
          :class="{ 'is-active': playground.kit === pane.kit }"
          :data-pane="pane.kit"
          :aria-labelledby="`pane-${pane.kit}`"
        >
          <div class="lab-pane-head">
            <h2 :id="`pane-${pane.kit}`">{{ pane.title }}</h2>
            <p>{{ pane.note }}</p>
          </div>
          <div class="lab-canvas" :class="`lab-canvas--${pane.kit}`" :style="pane.kit === 'mist' ? { '--lab-accent': playground.theme.accent } : undefined">
            <RidgeScene v-if="pane.kit === 'mist'" :mode="playground.theme.mode" fit="xMidYMid slice" />
            <OrderDemo :kit="pane.kit" :theme="playground.theme" :filter="playground.filter" :limit="pageSize" :page="currentPage" @update:page="page = $event" @update:filter="setFilter" />
          </div>
        </section>
      </div>
    </div>

    <CodePanel :code="code" />
  </div>
</template>
