export type ThemeMode = 'light' | 'dark'

export interface ThemeConfig {
  mode: ThemeMode
  accent: string
  glass: boolean
  blur: number
  opacity: number
}

export const accentPresets = [
  { color: '#385ce8', name: '湖蓝' },
  { color: '#6c48dd', name: '暮紫' },
  { color: '#137b80', name: '青瓷' },
] as const

export const playgroundPresets = [
  ...accentPresets,
  { color: '#b8432f', name: '赤陶' },
  { color: '#2f7d4f', name: '松绿' },
] as const

export const blurRange = { min: 0, max: 40, step: 1 } as const
export const opacityRange = { min: 0.2, max: 1, step: 0.02 } as const

/** 与 MistProvider 未传 opacity 时的取值一致。 */
export const defaultOpacity = (mode: ThemeMode) => mode === 'dark' ? 0.78 : 0.72

export function defaultTheme(mode: ThemeMode = 'light'): ThemeConfig {
  return { mode, accent: accentPresets[0].color, glass: true, blur: 20, opacity: defaultOpacity(mode) }
}

/** 切换明暗时，未手动调整过的透明度跟随 MistProvider 的默认值。 */
export function withMode(theme: ThemeConfig, mode: ThemeMode): ThemeConfig {
  const opacity = theme.opacity === defaultOpacity(theme.mode) ? defaultOpacity(mode) : theme.opacity
  return { ...theme, mode, opacity }
}

export const isSameTheme = (a: ThemeConfig, b: ThemeConfig) =>
  a.mode === b.mode && a.accent === b.accent && a.glass === b.glass && a.blur === b.blur && a.opacity === b.opacity

export function parseAccent(value: string | null | undefined): string | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(value ?? '')
  return match ? `#${match[1]!.toLowerCase()}` : null
}

function parseNumber(value: string | null | undefined, min: number, max: number, digits: number): number | null {
  if (!value || !/^\d{1,3}(\.\d{1,4})?$/.test(value)) return null
  const number = Number(value)
  if (number < min || number > max) return null
  return Number(number.toFixed(digits))
}

export const parseBlur = (value: string | null | undefined) => parseNumber(value, blurRange.min, blurRange.max, 0)
export const parseOpacity = (value: string | null | undefined) => parseNumber(value, opacityRange.min, opacityRange.max, 2)
