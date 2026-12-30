import { shallowRef } from 'vue'
import type { NativeKit } from './nativeKit'

export const loadedNativeKit = shallowRef<NativeKit>()
let pending: Promise<NativeKit> | undefined

/** 工作台静态引入 nativeKit 并在此登记，Vite 会把它和路由代码并行预载。 */
export function registerNativeKit(kit: NativeKit) {
  loadedNativeKit.value = kit
  return kit
}

/** 并发调用共用一次请求；失败后清空，允许再次加载。 */
export function loadNativeKit(importer: () => Promise<{ nativeKit: NativeKit }> = () => import('./nativeKit')): Promise<NativeKit> {
  if (loadedNativeKit.value) return Promise.resolve(loadedNativeKit.value)
  return pending ??= importer()
    .then(module => registerNativeKit(module.nativeKit))
    .finally(() => { pending = undefined })
}

export const preloadNativeKit = () => { loadNativeKit().catch(() => {}) }
