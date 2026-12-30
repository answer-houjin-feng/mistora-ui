import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'

/** Ant 的弹层通常挂在 body 上，不能依赖页面内 .mist-root 的层叠关系。 */
export const layerTheme: InjectionKey<ComputedRef<string>> = Symbol('mist-layer-theme')
export const layerBlur: InjectionKey<ComputedRef<number>> = Symbol('mist-layer-blur')

export function useLayerClass() {
  const theme = inject(layerTheme, null)
  return computed(() => `mist-layer ${theme?.value ?? 'mist-layer-light'}`)
}

export function useLayerBlur() {
  const blur = inject(layerBlur, null)
  return computed(() => blur?.value ?? 20)
}
