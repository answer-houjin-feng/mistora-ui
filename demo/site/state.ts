import { computed, reactive, ref, type Ref } from 'vue'
import { defaultFilter, type DemoKit, type OrderFilter } from './orders/orders'
import { serializePlayground, type PlaygroundState } from './share'
import { accentPresets, defaultTheme, withMode, type ThemeConfig, type ThemeMode } from './theme'

export interface DocsPreferences {
  accent: Ref<string>
  glass: Ref<boolean>
  catalogQuery: Ref<string>
  category: Ref<string>
  kind: Ref<'mistora' | 'ant' | ''>
  openGroups: Ref<Set<string>>
}

/** 跨页面保留的站点状态：文档视图懒加载并卸载后，筛选和外观设置仍然保留。 */
export function createSiteState() {
  const playground = reactive<PlaygroundState>({ theme: defaultTheme(), filter: defaultFilter(), kit: 'mist' })
  const docs: DocsPreferences = {
    accent: ref(accentPresets[0].color),
    glass: ref(true),
    catalogQuery: ref(''),
    category: ref(''),
    kind: ref(''),
    openGroups: ref(new Set<string>()),
  }
  const setTheme = (theme: ThemeConfig) => { playground.theme = { ...theme } }
  const mode = computed<ThemeMode>({
    get: () => playground.theme.mode,
    set: value => setTheme(withMode(playground.theme, value)),
  })
  return {
    playground,
    docs,
    mode,
    playgroundHref: computed(() => serializePlayground(playground)),
    toggleMode: () => { mode.value = mode.value === 'light' ? 'dark' : 'light' },
    setTheme,
    setFilter: (filter: OrderFilter) => { playground.filter = { ...filter } },
    setKit: (kit: DemoKit) => { playground.kit = kit },
    apply: (next: PlaygroundState) => {
      playground.theme = { ...next.theme }
      playground.filter = { ...next.filter }
      playground.kit = next.kit
    },
  }
}

export type SiteState = ReturnType<typeof createSiteState>
