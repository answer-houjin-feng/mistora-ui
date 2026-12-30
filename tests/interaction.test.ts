import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { GlassNav, NumberFlip, SortableGrid, Spotlight } from '../src/interaction'

describe('GlassNav', () => {
  it('支持受控值、作用域插槽和跳过禁用选项的键盘选择', async () => {
    const items = [
      { value: 'overview', label: '总览' },
      { value: 'archive', label: '归档', disabled: true },
      { value: 'activity', label: '动态' },
    ]
    const wrapper = mount(GlassNav, {
      attachTo: document.body,
      props: { items, value: 'overview' },
      slots: { item: `<template #item="{ item }">视图：{{ item.label }}</template>` },
    })
    try {
      const radios = wrapper.findAll('[role="radio"]')
      expect(radios[0].text()).toBe('视图：总览')
      expect(radios.map(radio => radio.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
      await radios[0].trigger('keydown', { key: 'ArrowRight' })
      expect(wrapper.emitted('update:value')).toEqual([['activity']])
      expect(wrapper.emitted('change')).toEqual([[items[2]]])
      expect(document.activeElement).toBe(radios[2].element)
      await wrapper.setProps({ value: 'activity' })
      expect(radios[2].attributes('aria-checked')).toBe('true')
      expect(radios[2].attributes('tabindex')).toBe('0')
      await wrapper.setProps({ disabled: true })
      await radios[2].trigger('keydown', { key: 'ArrowLeft' })
      expect(radios.every(radio => radio.attributes('disabled') !== undefined)).toBe(true)
      expect(wrapper.emitted('update:value')).toHaveLength(1)
    } finally {
      wrapper.unmount()
    }
  })
})

describe('Spotlight', () => {
  it('在主题容器中打开，搜索、跳过禁用项，以 Enter 选择后恢复焦点', async () => {
    const commands = [
      { id: 'archived', label: '归档项目', disabled: true },
      { id: 'create', label: '创建项目', keywords: ['new'] },
      { id: 'recent', label: '最近项目', description: '已查看' },
    ]
    const wrapper = mount(defineComponent({
      components: { Spotlight },
      data: () => ({ open: false, commands }),
      template: `
        <div class="mist-root" data-theme="dark" data-glass="false">
          <button class="trigger" @click="open = true">打开</button>
          <Spotlight v-model:open="open" :commands="commands"><template #empty>没有指令</template></Spotlight>
        </div>`,
    }), { attachTo: document.body })
    try {
      const trigger = wrapper.get<HTMLButtonElement>('.trigger')
      trigger.element.focus()
      await trigger.trigger('click')
      const input = wrapper.get<HTMLInputElement>('[role="combobox"]')
      expect(input.element.closest('.mist-root')?.getAttribute('data-theme')).toBe('dark')
      expect(wrapper.get('[role="dialog"]').attributes('aria-modal')).toBe('true')
      expect(document.activeElement).toBe(input.element)
      const options = wrapper.findAll('[role="option"]')
      expect(options[0].attributes('aria-disabled')).toBe('true')
      expect(options[1].attributes('aria-selected')).toBe('true')
      await input.trigger('keydown', { key: 'ArrowDown' })
      expect(options[2].attributes('aria-selected')).toBe('true')
      await input.setValue('没有')
      expect(wrapper.get('[role="status"]').text()).toBe('没有指令')
      expect(wrapper.get('[role="listbox"]').attributes('id')).toBe(input.attributes('aria-controls'))
      expect(input.attributes('aria-expanded')).toBe('true')
      expect(input.attributes('aria-activedescendant')).toBeUndefined()
      await input.setValue('ＮＥＷ 项目')
      expect(wrapper.findAll('[role="option"]')).toHaveLength(1)
      await input.trigger('keydown', { key: 'Enter', isComposing: true })
      const spotlight = wrapper.getComponent(Spotlight)
      expect(spotlight.emitted('select')).toBeUndefined()
      await input.trigger('keydown', { key: 'Enter' })
      expect(spotlight.emitted('select')).toEqual([[commands[1]]])
      expect(spotlight.emitted('update:open')).toEqual([[false]])
      await vi.waitFor(() => expect(document.activeElement).toBe(trigger.element))
      await trigger.trigger('click')
      const reopenedInput = wrapper.get<HTMLInputElement>('[role="combobox"]')
      expect(reopenedInput.element.value).toBe('')
      await reopenedInput.trigger('keydown', { key: 'Escape' })
      expect(spotlight.emitted('update:open')).toEqual([[false], [false]])
    } finally {
      wrapper.unmount()
    }
    expect(document.querySelector('.mist-spotlight')).toBeNull()
  })

  it('按规范化关键词匹配后只返回前 N 条，空态保留 listbox 且键盘选择一致', async () => {
    const commands = [
      { id: 'alpha', label: 'Alpha 项目', keywords: ['new'] },
      { id: 'beta', label: 'Beta 项目', keywords: ['new'] },
      { id: 'gamma', label: 'Gamma 项目', keywords: ['new'], disabled: true },
      { id: 'delta', label: 'Delta 项目', keywords: ['new'] },
    ]
    const wrapper = mount(defineComponent({
      components: { Spotlight },
      data: () => ({ open: true, commands, maxResults: 2 }),
      template: '<div class="mist-root"><Spotlight v-model:open="open" :commands="commands" :max-results="maxResults" /></div>',
    }), { attachTo: document.body })
    try {
      await nextTick()
      const input = wrapper.get<HTMLInputElement>('[role="combobox"]')
      const list = wrapper.get('[role="listbox"]')
      expect(input.attributes('aria-controls')).toBe(list.attributes('id'))
      expect(input.attributes('aria-expanded')).toBe('true')
      await input.setValue('ＮＥＷ')
      expect(wrapper.findAll('[role="option"]').map(option => option.text())).toEqual(['Alpha 项目', 'Beta 项目'])
      expect(wrapper.findAll('[role="option"]')).toHaveLength(2)
      await input.trigger('keydown', { key: 'ArrowDown' })
      expect(wrapper.findAll('[role="option"]')[1]?.attributes('aria-selected')).toBe('true')
      await input.trigger('keydown', { key: 'Enter' })
      expect(wrapper.getComponent(Spotlight).emitted('select')).toEqual([[commands[1]]])

      await wrapper.setData({ open: true, maxResults: 2 })
      await nextTick()
      const reopened = wrapper.get<HTMLInputElement>('[role="combobox"]')
      await reopened.setValue('没有')
      const emptyList = wrapper.get('[role="listbox"]')
      expect(emptyList.attributes('id')).toBe(list.attributes('id'))
      expect(wrapper.findAll('[role="option"]')).toHaveLength(0)
      expect(wrapper.get('[role="status"]').text()).toContain('未找到相关指令')
      expect(emptyList.element.contains(wrapper.get('[role="status"]').element)).toBe(false)
      expect(reopened.attributes('aria-controls')).toBe(emptyList.attributes('id'))
      expect(reopened.attributes('aria-expanded')).toBe('true')
      expect(reopened.attributes('aria-activedescendant')).toBeUndefined()
      await reopened.trigger('keydown', { key: 'ArrowDown' })
      expect(reopened.attributes('aria-activedescendant')).toBeUndefined()
      await reopened.trigger('keydown', { key: 'Enter' })
      expect(wrapper.getComponent(Spotlight).emitted('select')).toHaveLength(1)
    } finally {
      wrapper.unmount()
    }
  })

  it('上限为 0 或负数时不返回结果，超出上限的匹配命令不会出现，空字符串 id 仍可选', async () => {
    const commands = [
      { id: '', label: '空编号指令', keywords: ['blank'] },
      { id: 'keep', label: '保留指令', keywords: ['limit'] },
      { id: 'later', label: '上限之后', keywords: ['limit'] },
    ]
    const wrapper = mount(defineComponent({
      components: { Spotlight },
      data: () => ({ open: true, commands, maxResults: 1 as number | undefined }),
      template: '<div class="mist-root"><Spotlight v-model:open="open" :commands="commands" :max-results="maxResults" /></div>',
    }), { attachTo: document.body })
    try {
      await nextTick()
      const input = wrapper.get<HTMLInputElement>('[role="combobox"]')
      expect(input.attributes('aria-expanded')).toBe('true')
      expect(wrapper.findAll('[role="option"]').map(option => option.text())).toEqual(['空编号指令'])
      expect(input.attributes('aria-activedescendant')).toBe(wrapper.get('[role="option"]').attributes('id'))
      await input.trigger('keydown', { key: 'Enter' })
      expect(wrapper.getComponent(Spotlight).emitted('select')).toEqual([[commands[0]]])

      await wrapper.setData({ open: true, maxResults: 1 })
      await nextTick()
      const limited = wrapper.get<HTMLInputElement>('[role="combobox"]')
      await limited.setValue('limit')
      expect(wrapper.findAll('[role="option"]').map(option => option.text())).toEqual(['保留指令'])
      expect(wrapper.text()).not.toContain('上限之后')

      await wrapper.setData({ maxResults: 0 })
      await nextTick()
      expect(wrapper.findAll('[role="option"]')).toHaveLength(0)
      expect(wrapper.get('[role="listbox"]').attributes('id')).toBeTruthy()
      expect(wrapper.get('[role="status"]').text()).toContain('未找到相关指令')
      expect(wrapper.get<HTMLInputElement>('[role="combobox"]').attributes('aria-activedescendant')).toBeUndefined()

      await wrapper.setData({ maxResults: -2 })
      await nextTick()
      expect(wrapper.findAll('[role="option"]')).toHaveLength(0)
      await wrapper.get<HTMLInputElement>('[role="combobox"]').trigger('keydown', { key: 'Enter' })
      expect(wrapper.getComponent(Spotlight).emitted('select')).toHaveLength(1)
    } finally {
      wrapper.unmount()
    }
  })
})

describe('SortableGrid', () => {
  const initial = Object.freeze([{ id: 'a', title: '产研' }, { id: 'b', title: '设计' }, { id: 'c', title: '产品' }])
  function mountGrid() {
    return mount(defineComponent({
      components: { SortableGrid },
      data: () => ({ tiles: [...initial] }),
      template: `
        <SortableGrid v-model="tiles" :item-key="tile => tile.id" :item-label="tile => tile.title">
          <template #default="{ item }"><strong>{{ item.title }}</strong></template>
        </SortableGrid>`,
    }), { attachTo: document.body })
  }

  it('通过点击和键盘重排并保留稳定的卡片 DOM', async () => {
    const wrapper = mountGrid()
    try {
      const first = wrapper.findAll('li')[0].element
      const handle = wrapper.get<HTMLButtonElement>('[aria-label="拖动排序：产研"]').element
      const later = wrapper.get<HTMLButtonElement>('[aria-label="后移：产研"]')
      later.element.focus()
      await later.trigger('click')
      expect(wrapper.findAll('strong').map(tile => tile.text())).toEqual(['设计', '产研', '产品'])
      expect(wrapper.findAll('li')[1].element).toBe(first)
      handle.focus()
      await wrapper.get('[aria-label="拖动排序：产研"]').trigger('keydown', { key: 'End' })
      expect(wrapper.findAll('li')[2].element).toBe(first)
      expect(wrapper.get('[aria-label="拖动排序：产研"]').element).toBe(handle)
      expect(document.activeElement).toBe(handle)
      expect(wrapper.get('[role="status"]').text()).toContain('第 3 项')
      expect(wrapper.getComponent(SortableGrid).emitted('change')?.[1]?.[0]).toMatchObject({ key: 'a', from: 1, to: 2 })
      expect(initial.map(item => item.id)).toEqual(['a', 'b', 'c'])
    } finally {
      wrapper.unmount()
    }
  })

  it('通过 DataTransfer 拖放至其他卡片并清除拖动状态', async () => {
    const wrapper = mountGrid()
    try {
      const handle = wrapper.get('[aria-label="拖动排序：产研"]')
      const receiver = wrapper.findAll('li')[2]
      const dataTransfer = new DataTransfer()
      vi.spyOn(dataTransfer, 'setDragImage').mockImplementation(() => undefined)
      const dispatch = (type: string, element: Element) => {
        const event = new MouseEvent(type, { bubbles: true, cancelable: true })
        Object.defineProperty(event, 'dataTransfer', { value: dataTransfer })
        return element.dispatchEvent(event)
      }
      dispatch('dragstart', handle.element)
      expect(dataTransfer.getData('text/plain')).toBe('a')
      expect(dispatch('dragover', receiver.element)).toBe(false)
      await nextTick()
      expect(receiver.attributes('data-target')).toBe('true')
      dispatch('drop', receiver.element)
      await nextTick()
      expect(wrapper.findAll('strong').map(tile => tile.text())).toEqual(['设计', '产品', '产研'])
      expect(wrapper.find('[data-dragging], [data-target]').exists()).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })
})

describe('NumberFlip', () => {
  it('按设置显示负数和小数，只滚动变化的数位，并支持 0 时长', async () => {
    const wrapper = mount(NumberFlip, {
      props: { value: -1234.5, locale: 'en-US', format: { minimumFractionDigits: 2 } },
    })
    try {
      expect(wrapper.get('.mist-interaction-sr-only').text()).toBe('-1,234.50')
      expect(wrapper.find('[data-moving]').exists()).toBe(false)
      await wrapper.setProps({ value: -1234.51 })
      expect(wrapper.attributes('data-direction')).toBe('down')
      expect(wrapper.findAll('[data-moving]')).toHaveLength(1)
      expect(wrapper.get('.mist-number-old').text()).toBe('0')
      expect(wrapper.get('.mist-interaction-sr-only').text()).toBe('-1,234.51')
      await wrapper.setProps({ value: 42, duration: 0 })
      expect(wrapper.find('[data-moving]').exists()).toBe(false)
      expect(wrapper.get('.mist-number-value').text()).toBe('42.00')
    } finally {
      wrapper.unmount()
    }
  })
})
