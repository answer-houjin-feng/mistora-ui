import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { Message, MistProvider, Notification } from '../src'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('受控反馈', () => {
  it('消息跟随开关，关闭或卸载后不残留，旧回调不能关掉新消息', async () => {
    const warnings: string[] = []
    vi.spyOn(console, 'warn').mockImplementation(message => warnings.push(String(message)))
    const Example = defineComponent({
      components: { MistProvider, Message },
      setup() {
        return { open: ref(false), generation: ref(1) }
      },
      template: `
        <MistProvider mode="dark">
          <Message v-model:open="open" type="success" :duration="0">第 {{ generation }} 次保存</Message>
        </MistProvider>`,
    })
    const wrapper = mount(Example, { attachTo: document.body })
    const notices = () => [...document.body.querySelectorAll('.ant-message-notice')]
    wrapper.vm.open = true
    await flushPromises()
    expect(notices()).toHaveLength(1)
    expect(notices()[0]?.textContent).toContain('第 1 次保存')
    expect(notices()[0]?.className).toContain('mist-layer-dark')

    wrapper.vm.generation = 2
    wrapper.vm.open = false
    await nextTick()
    wrapper.vm.open = true
    await flushPromises()
    expect(notices().map(notice => notice.textContent).join('')).toContain('第 2 次保存')
    expect(notices().filter(notice => notice.textContent?.includes('第 2 次保存'))).toHaveLength(1)

    wrapper.vm.open = false
    await flushPromises()
    expect(wrapper.vm.open).toBe(false)
    wrapper.unmount()
    await flushPromises()
    expect(notices()).toHaveLength(0)
    expect(warnings.join('\n')).not.toContain('Slot')
  })

  it('通知渲染操作插槽，重复打开只保留当前一条', async () => {
    const Example = defineComponent({
      components: { Notification },
      setup() {
        return { open: ref(true), title: ref('导出完成') }
      },
      template: `
        <Notification v-model:open="open" :message="title" :duration="0">
          可以下载月报
          <template #action><button type="button">知道了</button></template>
        </Notification>`,
    })
    const wrapper = mount(Example, { attachTo: document.body })
    await flushPromises()
    const current = () => [...document.body.querySelectorAll('.ant-notification-notice')]
    expect(current()).toHaveLength(1)
    expect(current()[0]?.textContent).toContain('可以下载月报')
    expect(current()[0]?.querySelector('button')?.textContent).toBe('知道了')
    expect(current()[0]?.className).toContain('mist-layer')

    wrapper.vm.title = '导出失败'
    wrapper.vm.open = false
    await nextTick()
    wrapper.vm.open = true
    await flushPromises()
    expect(current().filter(notice => notice.textContent?.includes('导出失败'))).toHaveLength(1)
    wrapper.unmount()
    await flushPromises()
    expect(current()).toHaveLength(0)
  })
})
