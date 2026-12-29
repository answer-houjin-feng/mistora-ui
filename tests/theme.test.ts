import { defineComponent, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { Button as AButton, Input as AInput } from 'ant-design-vue'
import { describe, expect, it } from 'vitest'
import { GlassCard, MistProvider } from '../src'

describe('Mistora 与原生 Ant Design Vue 混用', () => {
  it('将自定义 class、id、样式与事件放在真实主题容器上', async () => {
    let clicks = 0
    const wrapper = mount(MistProvider, {
      props: { mode: 'dark', blur: 16 },
      attrs: {
        id: 'theme',
        class: 'docs-root',
        style: { padding: '12px' },
        onClick: () => { clicks++ },
      },
      slots: { default: '<span>应用</span>' },
    })
    const root = wrapper.get('.mist-root')
    expect(root.classes()).toContain('docs-root')
    expect(root.attributes('id')).toBe('theme')
    expect(root.attributes('style')).toContain('12px')
    expect(root.attributes('style')).toContain('16px')
    await root.trigger('click')
    expect(clicks).toBe(1)
    wrapper.unmount()
  })

  it('局部主题响应变化，支持原生插槽、v-model:value、事件与容器属性', async () => {
    const Example = defineComponent({
      components: { MistProvider, GlassCard, AInput, AButton },
      setup() {
        return { dark: ref(false), text: ref('') }
      },
      template: `
        <MistProvider :mode="dark ? 'dark' : 'light'" accent="#3565EF">
          <GlassCard data-testid="card" class="order">
            <a-input v-model:value="text"><template #prefix>名称</template></a-input>
            <a-button @click="dark = !dark">{{ text }}</a-button>
          </GlassCard>
        </MistProvider>`,
    })
    const wrapper = mount(Example)
    expect(wrapper.get('.mist-root').attributes('data-theme')).toBe('light')
    expect(wrapper.get('[data-testid="card"]').classes()).toContain('order')
    expect(wrapper.text()).toContain('名称')
    await wrapper.get('input').setValue('夜间模式')
    expect(wrapper.get('button').text()).toBe('夜间模式')
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('.mist-root').attributes('data-theme')).toBe('dark')
    wrapper.unmount()
  })
})
