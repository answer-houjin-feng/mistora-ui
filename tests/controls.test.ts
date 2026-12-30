import { mount } from '@vue/test-utils'
import { Select as AntSelect } from 'ant-design-vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { Button, Input, MistProvider, Modal, Select } from '../src'
import { componentCatalog } from '../src/catalog'
import * as library from '../src'

afterEach(() => vi.restoreAllMocks())

describe('Ant 主题适配', () => {
  it('把 class、id 和点击放在真实按钮上，且事件只触发一次', async () => {
    let clicks = 0
    const wrapper = mount(Button, {
      attrs: { id: 'save', class: 'extra', onClick: () => { clicks += 1 } },
      slots: { default: '保存' },
    })
    const button = wrapper.get('button')
    expect(button.attributes('id')).toBe('save')
    expect(button.classes()).toEqual(expect.arrayContaining(['mist-control', 'mist-button', 'extra']))
    expect(wrapper.element).toBe(button.element)
    await button.trigger('click')
    expect(clicks).toBe(1)
    wrapper.unmount()
  })

  it('Select 浮层跟随最近 Provider 的模式、玻璃和实时模糊，并保留用户弹层属性', async () => {
    const Example = defineComponent({
      components: { MistProvider, Select },
      setup() {
        return {
          dark: ref(true),
          glass: ref(true),
          blur: ref(12),
          owner: ref<string>(),
          other: ref<string>(),
        }
      },
      template: `
        <div>
          <MistProvider :mode="dark ? 'dark' : 'light'" :glass="glass" :blur="blur">
            <Select
              v-model:value="owner"
              popup-class-name="owner-menu"
              :dropdown-style="{ zIndex: 2100, minWidth: '180px' }"
              :options="[{ label: '林夏', value: 'lin' }]"
            />
          </MistProvider>
          <MistProvider mode="light" :glass="false" :blur="4">
            <Select v-model:value="other" :options="[{ label: '北屿', value: 'bei' }]" />
          </MistProvider>
        </div>`,
    })
    const wrapper = mount(Example, { attachTo: document.body })
    try {
      const selects = wrapper.findAll('.ant-select-selector')
      await selects[0]!.trigger('mousedown')
      await vi.waitFor(() => expect(document.body.querySelector('.owner-menu')).toBeTruthy())
      const darkPopup = document.body.querySelector<HTMLElement>('.owner-menu')
      expect(darkPopup?.className).toContain('mist-layer-dark')
      expect(darkPopup?.className).not.toContain('mist-layer-solid')
      expect(darkPopup?.style.getPropertyValue('--mist-blur')).toBe('12px')
      expect(darkPopup?.style.zIndex).toBe('2100')
      expect(darkPopup?.style.minWidth).toBe('180px')
      expect(document.body.className).not.toContain('mist-layer')
      expect(document.body.style.getPropertyValue('--mist-blur')).toBe('')

      wrapper.vm.blur = 28
      await vi.waitFor(() => expect(document.body.querySelector<HTMLElement>('.owner-menu')?.style.getPropertyValue('--mist-blur')).toBe('28px'))
      wrapper.vm.glass = false
      await vi.waitFor(() => expect(document.body.querySelector('.owner-menu')?.className).toContain('mist-layer-solid'))

      await selects[1]!.trigger('mousedown')
      await vi.waitFor(() => expect([...document.body.querySelectorAll('.ant-select-dropdown')].some(node => node.textContent?.includes('北屿'))).toBe(true))
      const lightPopup = [...document.body.querySelectorAll<HTMLElement>('.ant-select-dropdown')].find(node => node.textContent?.includes('北屿'))
      expect(lightPopup?.className).toContain('mist-layer-light')
      expect(lightPopup?.className).toContain('mist-layer-solid')
      expect(lightPopup?.style.getPropertyValue('--mist-blur')).toBe('0px')
      expect(document.body.className).not.toContain('mist-layer')
    } finally {
      wrapper.unmount()
    }
  })

  it('没有 Provider 时 Select 浮层回退浅色主题且不污染 body', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      attrs: { options: [{ label: '林夏', value: 'lin' }], 'aria-label': '负责人' },
    })
    try {
      await wrapper.get('.ant-select-selector').trigger('mousedown')
      await vi.waitFor(() => expect(document.body.querySelector('.ant-select-dropdown')).toBeTruthy())
      const popup = document.body.querySelector<HTMLElement>('.ant-select-dropdown')
      expect(popup?.className).toContain('mist-layer')
      expect(popup?.className).toContain('mist-layer-light')
      expect(popup?.style.getPropertyValue('--mist-blur')).toBe('20px')
      expect(document.body.className).not.toContain('mist-layer')
      expect(document.body.style.getPropertyValue('--mist-blur')).toBe('')
    } finally {
      wrapper.unmount()
    }
  })

  it('保留输入框的 v-model，并把弹层类合并进当前主题', async () => {
    const Example = defineComponent({
      components: { MistProvider, Input, Select },
      setup() {
        return { text: ref(''), owner: ref<string>() }
      },
      template: `
        <MistProvider mode="dark" :glass="false">
          <Input v-model:value="text" aria-label="名称" />
          <Select v-model:value="owner" popup-class-name="owner-menu" :options="[{ label: '林夏', value: 'lin' }]" />
        </MistProvider>`,
    })
    const wrapper = mount(Example)
    await wrapper.get('input').setValue('北屿')
    expect(wrapper.vm.text).toBe('北屿')
    const popupClass = wrapper.getComponent(AntSelect).props('popupClassName')
    expect(popupClass).toContain('owner-menu')
    expect(popupClass).toContain('mist-layer-dark')
    expect(popupClass).toContain('mist-layer-solid')
    wrapper.unmount()
  })

  it.each(['Select', 'Cascader'] as const)('%s 把名称和收起状态交给输入框，避免引用未挂载的弹层', name => {
    const wrapper = mount(library[name], { attrs: { 'aria-label': '目的地' } })
    const input = wrapper.get('input[role="combobox"]')
    expect(input.attributes('aria-label')).toBe('目的地')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(input.attributes('aria-controls')).toBeUndefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    wrapper.unmount()
  })

  it('模板里的布尔属性和显式 false 都按原组件处理', () => {
    const Example = defineComponent({
      components: { Button },
      template: '<div><Button disabled block href="/orders" target="_blank">保存</Button><Button :disabled="false" :loading="false">取消</Button></div>',
    })
    const wrapper = mount(Example)
    const save = wrapper.get('a')
    const cancel = wrapper.get('button')
    expect(save.attributes('disabled')).toBeDefined()
    expect(save.classes()).toContain('ant-btn-block')
    expect(save.attributes('href')).toBe('/orders')
    expect(save.attributes('target')).toBe('_blank')
    expect(cancel.attributes('disabled')).toBeUndefined()
    expect(cancel.classes()).not.toContain('ant-btn-loading')
    wrapper.unmount()
  })

  it('把原组件的属性、事件和插槽交给内部组件', () => {
    const filter = () => true
    const wrapper = mount(Select, {
      attrs: {
        mode: 'multiple',
        maxTagCount: 2,
        showSearch: true,
        allowClear: true,
        placeholder: '选择成员',
        filterOption: filter,
        options: [{ label: '林夏', value: 'lin' }],
        'data-order': '24',
      },
    })
    const select = wrapper.getComponent(AntSelect)
    expect(select.props('mode')).toBe('multiple')
    expect(select.props('maxTagCount')).toBe(2)
    expect(select.props('showSearch')).toBe(true)
    expect(select.props('allowClear')).toBe(true)
    expect(select.props('placeholder')).toBe('选择成员')
    expect(select.props('filterOption')).toBe(filter)
    expect(select.props('options')).toEqual([{ label: '林夏', value: 'lin' }])
    expect(wrapper.get('.ant-select').attributes('data-order')).toBe('24')
    wrapper.unmount()
  })

  it('对话框使用 wrap 而不是把主题类写到错误节点', () => {
    const wrapper = mount(defineComponent({
      components: { MistProvider, Modal },
      template: '<MistProvider><Modal open wrap-class-name="audit" title="确认">内容</Modal></MistProvider>',
    }), { attachTo: document.body })
    const dialog = document.body.querySelector('.ant-modal-wrap')
    expect(dialog?.className).toContain('audit')
    expect(dialog?.className).toContain('mist-layer-light')
    expect(document.body.className).not.toContain('mist-layer')
    wrapper.unmount()
  })

  it('每个适配组件都能挂载并带上自己的主题类，且不触发弃用警告', () => {
    const warnings: unknown[] = []
    vi.spyOn(console, 'warn').mockImplementation(message => warnings.push(message))
    const names = componentCatalog.filter(item => item.kind === 'ant').map(item => item.name)
    const hiddenUntilOpen = ['Modal', 'Drawer']
    const empty: string[] = []
    expect(names).toHaveLength(29)
    for (const name of names) {
      const component = library[name] as object
      const wrapper = mount(component, {
        attrs: name === 'Cascader' ? { options: [] } : { 'aria-label': name },
        slots: name === 'Cascader' ? {} : { default: () => name },
      })
      if (wrapper.html().includes('mist-control')) {
        expect(wrapper.html(), name).toContain(`mist-${name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`)
      } else empty.push(name)
      wrapper.unmount()
    }
    expect(empty).toEqual(hiddenUntilOpen)
    const unexpected = warnings.map(String).filter(message => !message.includes('dropdownClassName'))
    expect(unexpected.join('\n')).not.toMatch(/deprecated|Vue warn/)
  })
})
