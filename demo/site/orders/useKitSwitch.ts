import { onScopeDispose, ref } from 'vue'
import { loadedNativeKit, loadNativeKit } from './native'
import type { DemoKit } from './orders'

export type SwitchStatus = 'idle' | 'loading' | 'failed'

/** 原生组件就绪后才真正切换，等待期间保留当前面板；结果以最后一次选择为准。 */
export function useKitSwitch(current: () => DemoKit, apply: (kit: DemoKit) => void) {
  const status = ref<SwitchStatus>('idle')
  let request = 0
  let busy = false
  let deferred = false
  let press: AbortController | undefined
  let frame = 0
  const cancel = () => { deferred = false; return ++request }
  onScopeDispose(() => { cancel(); endPress() })

  // 面板里的弹窗或下拉还开着、或指针尚未完成一次点击时暂缓切换。
  function finish() {
    deferred = busy || !!press
    if (deferred) return
    status.value = 'idle'
    apply('ant')
  }

  function setBusy(value: boolean) {
    busy = value
    if (deferred) finish()
  }

  function endPress() {
    press?.abort()
    press = undefined
    cancelAnimationFrame(frame)
    if (deferred) finish()
  }

  // 下拉在 mousedown 时就收起，要等这次点击处理完再决定是否切换。
  // 不限于等待中的按压，切换请求中途到来时同样生效。
  function startPress(event: PointerEvent) {
    if (event.button !== 0) return
    cancelAnimationFrame(frame)
    if (press) return
    const { signal } = press = new AbortController()
    window.addEventListener('pointerup', () => { frame = requestAnimationFrame(endPress) }, { capture: true, signal })
    window.addEventListener('pointercancel', endPress, { capture: true, signal })
    window.addEventListener('click', endPress, { signal })
  }

  async function select(kit: DemoKit) {
    const id = cancel()
    status.value = 'idle'
    if (kit === 'mist' || loadedNativeKit.value) return apply(kit)
    status.value = 'loading'
    try {
      await loadNativeKit()
    } catch {
      if (id === request) status.value = 'failed'
      return
    }
    if (id === request) finish()
  }

  // 工作台尚未加载完就回到首页时，先显示 Mistora 再按需切换。
  if (current() === 'ant' && !loadedNativeKit.value) {
    apply('mist')
    void select('ant')
  }
  return { status, select, setBusy, startPress }
}
