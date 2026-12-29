import { onMounted, useId, watch } from 'vue'

/**
 * 等 holder 挂载后再创建通知。卸载或快速重开时，旧消息的延迟关闭回调不能反写新状态。
 * 计时和悬停暂停由 Ant 处理，不创建额外定时器。
 */
export function useNotice<State extends { open?: boolean }>(
  state: () => State,
  show: (options: State, key: string, onClose: () => void) => void,
  destroy: (key: string) => void,
  closed: () => void,
) {
  const id = useId()
  let generation = 0
  onMounted(() => {
    watch(state, (options, _, onCleanup) => {
      if (!options.open) return
      const key = `${id}-${++generation}`
      let active = true
      onCleanup(() => {
        active = false
        destroy(key)
      })
      show(options, key, () => {
        if (!active) return
        active = false
        closed()
      })
    }, { immediate: true, flush: 'post' })
  })
}
