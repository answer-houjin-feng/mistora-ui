<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Check, ChevronDown, Copy } from '@lucide/vue'
import { useCopy } from '../clipboard'

const props = defineProps<{ code: string }>()
const { status, copy, reset } = useCopy()
const expanded = ref(false)
const pre = ref<HTMLElement>()
watch(() => props.code, reset)

// 只做轻量着色，所有片段都经文本插值输出。
const tokens = computed(() => props.code.split(/('[^'\n]*'|"[^"\n]*"|<\/?[A-Za-z][\w-]*|\b(?:import|from|const|function|type)\b)/g)
  .map((text, index) => ({
    text,
    kind: index % 2 === 0 ? '' : /^['"]/.test(text) ? 'str' : text.startsWith('<') ? 'tag' : 'kw',
  }))
  .filter(token => token.text))

async function onCopy() {
  if (await copy(props.code)) return
  expanded.value = true
  await nextTick()
  if (pre.value) window.getSelection()?.selectAllChildren(pre.value)
}
</script>

<template>
  <section class="lab-code" aria-labelledby="lab-code-title">
    <div class="lab-code-head">
      <div>
        <h2 id="lab-code-title">Vue 单文件组件</h2>
        <p>随当前主题实时生成，复制到项目中的 <code>.vue</code> 文件即可运行。</p>
      </div>
      <button type="button" class="lab-button lab-button--primary" data-action="copy-code" @click="onCopy">
        <Check v-if="status === 'copied'" :size="15" aria-hidden="true" /><Copy v-else :size="15" aria-hidden="true" />
        {{ status === 'copied' ? '已复制代码' : '复制代码' }}
      </button>
    </div>
    <p class="lab-feedback" :class="{ 'is-error': status === 'failed' }" role="status">
      <template v-if="status === 'failed'">复制失败，浏览器未允许访问剪贴板。代码已选中，请手动复制。</template>
      <span v-else-if="status === 'copied'" class="sr-only">代码已复制</span>
    </p>
    <div class="lab-code-frame" :class="{ 'is-expanded': expanded }">
      <div class="lab-code-bar mono">OrderBoard.vue</div>
      <pre ref="pre" tabindex="0" aria-label="生成的 Vue 代码"><code><template v-for="(token, index) in tokens" :key="index"><span v-if="token.kind" :class="`tok-${token.kind}`">{{ token.text }}</span><template v-else>{{ token.text }}</template></template></code></pre>
      <button type="button" class="lab-code-more" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? '收起代码' : '展开全部代码' }}<ChevronDown :size="15" aria-hidden="true" />
      </button>
    </div>
  </section>
</template>
