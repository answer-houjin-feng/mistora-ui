import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { VirtualList, VirtualTable } from '../src'
import { VirtualMasonry, VirtualSelect, VirtualTree } from '../src/performance'
import type { VirtualTreeNode } from '../src/performance'

const resizeCallbacks = new Set<() => void>()
let viewportWidth = 340

class TestResizeObserver {
  constructor(private readonly callback: () => void) {}
  observe() { resizeCallbacks.add(this.callback) }
  unobserve() { resizeCallbacks.delete(this.callback) }
  disconnect() { this.unobserve() }
}

enableAutoUnmount(afterEach)
beforeEach(() => {
  viewportWidth = 340
  vi.stubGlobal('ResizeObserver', TestResizeObserver)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => viewportWidth)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
    const own = Number.parseFloat(this.style.height)
    if (own) return own
    if (this.classList.contains('mist-virtual-table-body')) {
      const parentHeight = Number.parseFloat(this.parentElement?.style.height ?? '')
      return parentHeight ? Math.max(0, parentHeight - 44) : 0
    }
    return 0
  })
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: HTMLElement) {
    const space = this.querySelector<HTMLElement>('.mist-virtual-space')
    return Math.max(this.clientHeight, Number.parseFloat(space?.style.height ?? '') || 0)
  })
  // Happy DOM 不做布局，也不会在编程滚动后派发 scroll。
  vi.spyOn(Element.prototype, 'scrollTo').mockImplementation(function (this: HTMLElement, options: ScrollToOptions | number, y?: number) {
    const top = typeof options === 'number' ? y : options.top
    if (top === undefined) return
    const next = Math.max(0, Math.min(top, this.scrollHeight - this.clientHeight))
    if (next === this.scrollTop) return
    this.scrollTop = next
    queueMicrotask(() => { if (this.isConnected) this.dispatchEvent(new Event('scroll')) })
  })
})
afterEach(() => {
  resizeCallbacks.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('VirtualTree', () => {
  it('展开时有界挂载，支持缩进、键盘选择、禁用、滚动和收起后的焦点回退', async () => {
    const nodes: VirtualTreeNode[] = [
      {
        key: 'root',
        label: '部门',
        children: Array.from({ length: 4_000 }, (_, index) => ({ key: index, label: `成员 ${index}`, disabled: index === 0 })),
      },
      { key: 'end', label: '说明' },
    ]
    const wrapper = mount(VirtualTree, { props: { nodes, height: 120, rowHeight: 30 }, attachTo: document.body })
    const tree = wrapper.get<HTMLElement>('[role="tree"]')
    const rows = () => wrapper.findAll('[role="treeitem"]')
    const activeRow = () => rows().find((row) => row.attributes('id') === tree.attributes('aria-activedescendant'))

    await vi.waitFor(() => expect(rows()).toHaveLength(2))
    tree.element.focus()
    await tree.trigger('keydown', { key: 'ArrowRight' })
    await vi.waitFor(() => expect(rows().length).toBeGreaterThan(2))
    expect(rows().length).toBeLessThan(30)
    expect(wrapper.emitted('update:expandedKeys')).toEqual([[['root']]])

    await tree.trigger('keydown', { key: 'ArrowRight' })
    expect(activeRow()?.text()).toBe('成员 0')
    expect(activeRow()?.attributes('aria-level')).toBe('2')
    expect(activeRow()?.attributes('style')).toContain('--mist-tree-indent: 18px')
    await tree.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:selectedKey')).toBeUndefined()
    await tree.trigger('keydown', { key: 'ArrowDown' })
    await tree.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:selectedKey')).toEqual([[1]])

    await tree.trigger('keydown', { key: 'End' })
    await vi.waitFor(() => expect(activeRow()?.text()).toBe('说明'))
    expect(tree.element.scrollTop).toBeGreaterThan(100_000)
    expect(rows().length).toBeLessThan(30)
    await tree.trigger('keydown', { key: 'ArrowUp' })
    expect(activeRow()?.text()).toBe('成员 3999')
    await wrapper.setProps({ expandedKeys: [] })
    await vi.waitFor(() => expect(activeRow()?.text()).toBe('部门'))
    expect(rows()).toHaveLength(2)
  })

  it('无节点时渲染空插槽', () => {
    const wrapper = mount(VirtualTree, { props: { nodes: [] }, slots: { empty: '未配置节点' } })
    expect(wrapper.get('[role="status"]').text()).toBe('未配置节点')
    expect(wrapper.find('[role="treeitem"]').exists()).toBe(false)
  })
})

describe('VirtualSelect', () => {
  it('定位已选的远端选项、检索、跳过禁用项并支持键盘单选', async () => {
    const options = Array.from({ length: 10_000 }, (_, value) => ({
      value,
      label: `${value < 3 ? 'Alpha' : '档案'} ${value}`,
      disabled: value === 1,
    }))
    const wrapper = mount(VirtualSelect, { props: { options, value: 9_995, listHeight: 144 }, attachTo: document.body })
    const input = wrapper.get<HTMLInputElement>('[role="combobox"]')
    const panel = () => document.body.querySelector<HTMLElement>('.mist-virtual-select-panel')
    const optionsInPanel = () => [...(panel()?.querySelectorAll('[role="option"]') ?? [])]
    const activeOption = () => optionsInPanel().find((option) => option.getAttribute('id') === input.attributes('aria-activedescendant'))

    expect(input.element.value).toBe('档案 9995')
    input.element.focus()
    await vi.waitFor(() => expect(activeOption()?.textContent).toBe('档案 9995'))
    expect(panel()?.scrollTop).toBeGreaterThan(300_000)
    expect(optionsInPanel().length).toBeLessThan(30)

    await input.setValue('  ALPHA ')
    await vi.waitFor(() => expect(activeOption()?.textContent).toBe('Alpha 0'))
    panel()?.querySelector('[aria-disabled="true"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(wrapper.emitted('update:value')).toBeUndefined()
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(activeOption()?.textContent).toBe('Alpha 2')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:value')).toEqual([[2]])
    expect(wrapper.emitted('change')).toEqual([[2, options[2]]])
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(input.element.value).toBe('Alpha 2')
    await wrapper.setProps({ value: 9_994 })
    expect(input.element.value).toBe('档案 9994')
    expect(document.activeElement).toBe(input.element)
  })

  it('支持空结果、Esc、失焦清理及整体禁用', async () => {
    const outside = document.createElement('button')
    document.body.append(outside)
    const wrapper = mount(VirtualSelect, {
      props: { options: [{ value: 'a', label: '选项甲' }] },
      slots: { empty: ({ query }: { query: string }) => `未找到：${query}` },
      attachTo: document.body,
    })
    const input = wrapper.get<HTMLInputElement>('[role="combobox"]')
    try {
      input.element.focus()
      await input.setValue('无匹配')
      expect(document.body.querySelector('[role="status"]')?.textContent).toBe('未找到：无匹配')
      await input.trigger('keydown', { key: 'Escape' })
      expect(document.body.querySelector('[role="listbox"]')).toBeNull()
      expect(input.element.value).toBe('')
      expect(document.activeElement).toBe(input.element)

      await input.trigger('keydown', { key: 'ArrowUp' })
      expect(input.attributes('aria-expanded')).toBe('true')
      outside.focus()
      await nextTick()
      expect(document.body.querySelector('[role="listbox"]')).toBeNull()
      await wrapper.setProps({ disabled: true })
      await input.trigger('keydown', { key: 'ArrowDown' })
      expect(input.element.disabled).toBe(true)
      expect(input.attributes('aria-expanded')).toBe('false')
    } finally {
      outside.remove()
    }
  })

  it('弹层移出文档流并挂到最近主题容器，跟随滚动且不撑开布局', async () => {
    const host = document.createElement('div')
    host.className = 'mist-root'
    host.style.cssText = 'height: 80px; overflow: auto;'
    document.body.append(host)
    const wrapper = mount(VirtualSelect, {
      attachTo: host,
      props: { options: [{ value: 'a', label: '选项甲' }, { value: 'b', label: '选项乙' }], listHeight: 120 },
    })
    const field = wrapper.get<HTMLElement>('.mist-virtual-select-field')
    const rect = { top: 40, bottom: 80, left: 24, width: 220, height: 40, right: 244, x: 24, y: 40, toJSON: () => ({}) }
    vi.spyOn(field.element, 'getBoundingClientRect').mockReturnValue(rect as DOMRect)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(640)
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(800)
    try {
      const before = host.scrollHeight
      wrapper.get<HTMLInputElement>('[role="combobox"]').element.focus()
      await vi.waitFor(() => expect(document.body.querySelector('.mist-virtual-select-panel')).toBeTruthy())
      const panel = document.body.querySelector<HTMLElement>('.mist-virtual-select-panel')
      expect(wrapper.element.contains(panel)).toBe(false)
      expect(panel?.closest('.mist-root')).toBe(host)
      expect(panel?.style.position).toBe('fixed')
      expect(panel?.style.width).toBe('220px')
      expect(Number.parseFloat(panel?.style.left ?? '')).toBe(24)
      expect(Number.parseFloat(panel?.style.top ?? '')).toBeGreaterThanOrEqual(80)
      expect(host.scrollHeight).toBe(before)

      rect.top = 600
      rect.bottom = 640
      rect.y = 600
      host.dispatchEvent(new Event('scroll'))
      window.dispatchEvent(new Event('resize'))
      await vi.waitFor(() => expect(Number.parseFloat(panel?.style.top ?? '')).toBeLessThan(600))

      await wrapper.get('[role="combobox"]').trigger('keydown', { key: 'Tab' })
      expect(document.body.querySelector('.mist-virtual-select-panel')).toBeNull()
    } finally {
      wrapper.unmount()
      host.remove()
    }
  })

  it('没有主题容器时弹层回退到 body，并在卸载后移除监听', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const wrapper = mount(VirtualSelect, {
      attachTo: document.body,
      props: { options: [{ value: 'a', label: '选项甲' }] },
    })
    try {
      wrapper.get<HTMLInputElement>('[role="combobox"]').element.focus()
      await vi.waitFor(() => expect(document.body.querySelector('.mist-virtual-select-panel')).toBeTruthy())
      const panel = document.body.querySelector('.mist-virtual-select-panel')
      expect(panel?.parentElement).toBe(document.body)
      expect(add.mock.calls.some(([type, , options]) => type === 'scroll' && options === true)).toBe(true)
      wrapper.unmount()
      expect(document.body.querySelector('.mist-virtual-select-panel')).toBeNull()
      expect(remove.mock.calls.some(([type, , options]) => type === 'scroll' && options === true)).toBe(true)
    } finally {
      if (wrapper.exists()) wrapper.unmount()
    }
  })
})

describe('VirtualList 与 VirtualTable', () => {
  it('用像素尺寸校验高度，万行只挂载可见行并可滚动到指定索引', async () => {
    const items = Array.from({ length: 10_000 }, (_, index) => ({ id: index, name: `成员 ${index}` }))
    const list = mount(VirtualList<(typeof items)[number]>, {
      props: { items, itemKey: 'id', height: Number.NaN, rowHeight: 32, overscan: 2 },
      slots: { default: ({ item }: { item: (typeof items)[number] }) => item.name },
      attachTo: document.body,
    })
    const table = mount(VirtualTable<(typeof items)[number]>, {
      props: {
        dataSource: items,
        rowKey: 'id',
        height: Number.POSITIVE_INFINITY,
        rowHeight: 32,
        overscan: 2,
        columns: [{ title: '名称', dataIndex: 'name' }],
      },
      attachTo: document.body,
    })
    try {
      expect(list.get<HTMLElement>('.mist-virtual-list').element.style.height).toBe('1px')
      expect(table.get<HTMLElement>('.mist-virtual-table').element.style.height).toBe('1px')
      await list.setProps({ height: 160 })
      await table.setProps({ height: 204 })
      resizeCallbacks.forEach((callback) => callback())
      await nextTick()
      await vi.waitFor(() => expect(list.findAll('[data-virtual-row]').length).toBeGreaterThan(0))
      await vi.waitFor(() => expect(table.findAll('[data-virtual-row]').length).toBeGreaterThan(0))
      expect(list.findAll('[data-virtual-row]').length).toBeLessThan(20)
      expect(table.findAll('[data-virtual-row]').length).toBeLessThan(20)

      list.vm.scrollToIndex(9_999)
      table.vm.scrollToIndex(9_999)
      await nextTick()
      await vi.waitFor(() => expect(list.text()).toContain('成员 9999'))
      await vi.waitFor(() => expect(table.text()).toContain('成员 9999'))
      expect(list.findAll('[data-virtual-row]').length).toBeLessThan(20)
      expect(table.findAll('[data-virtual-row]').length).toBeLessThan(20)
      expect(list.get<HTMLElement>('.mist-virtual-list').element.scrollTop).toBeGreaterThan(300_000)
      expect(table.get<HTMLElement>('.mist-virtual-table-body').element.scrollTop).toBeGreaterThan(300_000)
    } finally {
      list.unmount()
      table.unmount()
    }
  })
})

describe('VirtualMasonry', () => {
  it('虚拟挂载不同高度的多列卡片，跳转后保留跨视口高卡，并按宽度和列数重排', async () => {
    const items = Array.from({ length: 5_000 }, (_, index) => ({ id: index, height: index === 0 ? 1_500 : 60 + index % 3 * 20 }))
    const wrapper = mount(VirtualMasonry<typeof items[number]>, {
      props: {
        items,
        itemKey: (item) => item.id,
        itemHeight: (item) => item.height,
        columns: 3,
        minColumnWidth: 100,
        gap: 8,
        height: 180,
        overscan: 0,
      },
      slots: { default: ({ index }: { index: number }) => `卡片 ${index}` },
      attachTo: document.body,
    })
    const viewport = wrapper.get<HTMLElement>('[role="region"]')
    const tiles = () => wrapper.findAll<HTMLElement>('[role="listitem"]')
    await vi.waitFor(() => expect(tiles().some((tile) => tile.attributes('data-column') === '2')).toBe(true))
    expect(tiles().length).toBeLessThan(15)
    const tall = tiles()[0]!.element
    expect(tall.style.height).toBe('1500px')

    viewport.element.scrollTop = 800
    await viewport.trigger('scroll')
    expect(tiles()[0]?.element).toBe(tall)
    expect(tiles().some((tile) => tile.text() === '卡片 1')).toBe(false)
    expect(tiles().length).toBeLessThan(15)
    viewportWidth = 220
    resizeCallbacks.forEach((callback) => callback())
    await nextTick()
    expect(tiles().some((tile) => tile.attributes('data-column') === '1')).toBe(true)
    expect(tiles().every((tile) => tile.attributes('data-column') !== '2')).toBe(true)

    await wrapper.setProps({ columns: 1 })
    expect(tiles().every((tile) => tile.attributes('data-column') === '0')).toBe(true)
    await wrapper.setProps({ items: [] })
    expect(viewport.element.scrollTop).toBe(0)
    expect(wrapper.get('[role="status"]').text()).toBe('暂无卡片')
    expect(tiles()).toHaveLength(0)
  })
})
