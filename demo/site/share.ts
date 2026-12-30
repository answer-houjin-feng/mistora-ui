import { isStatusFilter, keywordLimit, type DemoKit, type OrderFilter } from './orders/orders'
import { defaultTheme, parseAccent, parseBlur, parseOpacity, type ThemeConfig, type ThemeMode } from './theme'

export interface PlaygroundState {
  theme: ThemeConfig
  filter: OrderFilter
  kit: DemoKit
}

const knownKeys = ['mode', 'accent', 'glass', 'blur', 'opacity', 'status', 'q', 'view']
const maxQueryLength = 512

/** 关键词只用于本地过滤和回填输入框，去掉控制字符并限制长度。 */
export function sanitizeKeyword(value: string | null | undefined): string {
  return Array.from((value ?? '').replace(/[\p{Cc}\p{Cf}]/gu, '')).slice(0, keywordLimit).join('')
}

export function serializePlayground({ theme, filter, kit }: PlaygroundState): string {
  const params = new URLSearchParams({
    mode: theme.mode,
    accent: theme.accent.slice(1),
    glass: theme.glass ? '1' : '0',
    blur: String(theme.blur),
    opacity: String(theme.opacity),
  })
  if (filter.status !== 'all') params.set('status', filter.status)
  const keyword = sanitizeKeyword(filter.keyword).trim()
  if (keyword) params.set('q', keyword)
  if (kit !== 'mist') params.set('view', kit)
  return `#playground?${params}`
}

/** 链接中的每个参数都单独校验，缺失或非法的值回落到默认配置。 */
export function parsePlayground(query: string, fallbackMode: ThemeMode = 'light'): PlaygroundState | null {
  if (!query || query.length > maxQueryLength) return null
  const params = new URLSearchParams(query)
  if (!knownKeys.some(key => params.has(key))) return null
  const rawMode = params.get('mode')
  const base = defaultTheme(rawMode === 'dark' || rawMode === 'light' ? rawMode : fallbackMode)
  const glass = params.get('glass')
  const status = params.get('status')
  return {
    theme: {
      mode: base.mode,
      accent: parseAccent(params.get('accent')) ?? base.accent,
      glass: glass === '0' ? false : base.glass,
      blur: parseBlur(params.get('blur')) ?? base.blur,
      opacity: parseOpacity(params.get('opacity')) ?? base.opacity,
    },
    filter: {
      status: isStatusFilter(status) ? status : 'all',
      keyword: sanitizeKeyword(params.get('q')).trim(),
    },
    kit: params.get('view') === 'ant' ? 'ant' : 'mist',
  }
}
