import { onScopeDispose, ref } from 'vue'

export type CopyStatus = 'idle' | 'copied' | 'failed'

export async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function useCopy(resetAfter = 2400) {
  const status = ref<CopyStatus>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined
  const reset = () => {
    clearTimeout(timer)
    status.value = 'idle'
  }
  async function copy(text: string) {
    clearTimeout(timer)
    const ok = await writeClipboard(text)
    status.value = ok ? 'copied' : 'failed'
    if (ok) timer = setTimeout(reset, resetAfter)
    return ok
  }
  onScopeDispose(() => clearTimeout(timer))
  return { status, copy, reset }
}
