import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { MistProvider } from '../src'
import { CopyText, PermissionButton, ProDescriptions, ProSearch, ProUpload, StatusTag } from '../src/business'

afterEach(() => vi.restoreAllMocks())

describe('业务组件', () => {
  it('默认文本、密码和多行可清空，Select 真实挂载下拉，数字框不传 allowClear', async () => {
    const wrapper = mount(defineComponent({
      components: { MistProvider, ProSearch },
      data: () => ({
        filters: { keyword: '藤枝', secret: 'hidden', note: '备注', owner: 'lin', count: 3 },
        fields: [
          { name: 'keyword', label: '项目' },
          { name: 'secret', label: '口令', type: 'password' },
          { name: 'note', label: '说明', type: 'textarea' },
          { name: 'owner', label: '负责人', type: 'select', options: [{ label: '林夏', value: 'lin' }, { label: '北屿', value: 'bei' }] },
          { name: 'count', label: '数量', type: 'number' },
        ],
      }),
      template: '<MistProvider mode="dark" :glass="false"><ProSearch v-model="filters" :fields="fields" :collapsed-count="5" /></MistProvider>',
    }), { attachTo: document.body })
    try {
      const keyword = wrapper.get<HTMLInputElement>('input:not([type="password"])')
      expect(keyword.element.value).toBe('藤枝')
      expect(wrapper.find('.ant-input-clear-icon').exists()).toBe(true)
      await wrapper.get('.ant-input-clear-icon').trigger('click')
      const afterKeyword = wrapper.getComponent(ProSearch).emitted('update:modelValue') ?? []
      expect(afterKeyword.length).toBeGreaterThan(0)
      const keywordValues = afterKeyword[afterKeyword.length - 1]?.[0] as { keyword?: string; secret?: string; note?: string; owner?: string; count?: number }
      expect(keywordValues).toMatchObject({ secret: 'hidden', note: '备注', owner: 'lin', count: 3 })
      expect(keywordValues.keyword ?? '').toBe('')

      const password = wrapper.get<HTMLInputElement>('input[type="password"]')
      expect(password.element.value).toBe('hidden')
      const passwordClear = wrapper.get('.ant-input-password').find('.ant-input-clear-icon')
      expect(passwordClear.exists()).toBe(true)
      await wrapper.get('.ant-input-password-icon').trigger('click')
      expect(wrapper.get<HTMLInputElement>('.ant-input-password input').attributes('type')).toBe('text')
      await passwordClear.trigger('click')
      const afterSecret = wrapper.getComponent(ProSearch).emitted('update:modelValue') ?? []
      expect(afterSecret.length).toBeGreaterThan(0)
      const secretValues = afterSecret[afterSecret.length - 1]?.[0] as { secret?: string }
      expect(secretValues.secret ?? '').toBe('')

      const textarea = wrapper.get('textarea')
      expect((textarea.element as HTMLTextAreaElement).value).toBe('备注')
      const textareaClear = wrapper.get('.ant-input-textarea-affix-wrapper, .ant-input-affix-wrapper-textarea-with-clear-btn').find('.ant-input-clear-icon')
      expect(textareaClear.exists()).toBe(true)
      await textareaClear.trigger('click')
      const afterNote = wrapper.getComponent(ProSearch).emitted('update:modelValue') ?? []
      expect(afterNote.length).toBeGreaterThan(0)
      const noteValues = afterNote[afterNote.length - 1]?.[0] as { note?: string }
      expect(noteValues.note ?? '').toBe('')

      const number = wrapper.get('.ant-input-number')
      expect(number.find('.ant-input-clear-icon').exists()).toBe(false)
      expect(number.attributes('allow-clear')).toBeUndefined()
      expect(wrapper.get('.ant-input-number input').attributes('allow-clear')).toBeUndefined()

      await wrapper.get('.ant-select-selector').trigger('mousedown')
      await vi.waitFor(() => expect(document.body.querySelector('.ant-select-dropdown')).toBeTruthy())
      const dropdown = document.body.querySelector('.ant-select-dropdown')
      expect(dropdown?.textContent).toContain('林夏')
      expect(dropdown?.className).toContain('mist-layer-dark')
      expect(dropdown?.className).toContain('mist-layer-solid')
      const option = [...(dropdown?.querySelectorAll('.ant-select-item-option') ?? [])].find(item => item.textContent?.includes('北屿'))
      option?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await vi.waitFor(() => expect(wrapper.getComponent(ProSearch).emitted('update:modelValue')?.at(-1)?.[0]).toMatchObject({ owner: 'bei' }))
      await wrapper.get('.ant-select-clear').trigger('mousedown')
      await vi.waitFor(() => {
        const latest = wrapper.getComponent(ProSearch).emitted('update:modelValue')?.at(-1)?.[0] as { owner?: string }
        expect(latest.owner == null || latest.owner === '').toBe(true)
      })
    } finally {
      wrapper.unmount()
    }
  })

  it('查询表单保留收起条件，校验失败时展开，重置所有查询字段', async () => {
    const wrapper = mount(defineComponent({
      components: { ProSearch },
      data: () => ({
        filters: { id: 24, keyword: '藤枝', owner: '' },
        fields: [{ name: 'keyword', label: '项目' }, { name: 'owner', label: '负责人', required: true }],
      }),
      template: '<ProSearch v-model="filters" :fields="fields" :collapsed-count="1" />',
    }), { attachTo: document.body })
    try {
      const search = wrapper.getComponent(ProSearch)
      const form = wrapper.get('form')
      expect(wrapper.get('[aria-expanded]').attributes('aria-expanded')).toBe('false')
      expect(wrapper.findAll('input')[1]?.isVisible()).toBe(false)
      await form.trigger('submit')
      await vi.waitFor(() => expect(search.emitted('searchFailed')).toHaveLength(1))
      expect(search.emitted('search')).toBeUndefined()
      expect(wrapper.get('[aria-expanded]').attributes('aria-expanded')).toBe('true')
      await wrapper.findAll('input')[1]?.setValue('设计组')
      await wrapper.get('[aria-expanded]').trigger('click')
      await form.trigger('submit')
      await vi.waitFor(() => expect(search.emitted('search')).toEqual([[{ id: 24, keyword: '藤枝', owner: '设计组' }]]))
      await wrapper.get('button[type="button"]:not([aria-expanded])').trigger('click')
      expect(search.emitted('reset')).toEqual([[{ id: 24 }]])
      expect(search.emitted('update:modelValue')?.at(-1)).toEqual([{ id: 24 }])
    } finally {
      wrapper.unmount()
    }
  })

  it('详情字段保留 0 和 false，以具名插槽覆盖空值', () => {
    const wrapper = mount(ProDescriptions, {
      props: {
        data: { count: 0, archived: false, member: null, note: '' },
        fields: [
          { key: 'count', label: '数量' }, { key: 'archived', label: '归档' },
          { key: 'member', label: '人员' }, { key: 'note', label: '备注' }, { key: 'missing', label: '缺失' },
        ],
      },
      slots: { 'value-member': () => h('b', '尚未分配') },
    })
    try {
      expect(wrapper.findAll('dd').map((entry) => entry.text())).toEqual(['0', 'false', '尚未分配', '—', '—'])
      expect(wrapper.get('dd b').text()).toBe('尚未分配')
    } finally {
      wrapper.unmount()
    }
  })

  it('本地文件选择与拖入执行格式、大小及数量限制，能移除文件', async () => {
    const wrapper = mount(ProUpload, { props: { accept: '.txt,image/*', maxSize: 4, maxCount: 2 } })
    const picked = new File(['a'], '报告.TXT')
    const dropped = new File(['b'], '照片.png', { type: 'image/png' })
    const invalidType = new File(['c'], '影片.mp4', { type: 'video/mp4' })
    const invalidSize = new File(['12345'], '过大.txt')
    const extra = new File(['d'], '多余.txt')
    try {
      const input = wrapper.get('input')
      Object.defineProperty(input.element, 'files', { configurable: true, value: [picked] })
      await input.trigger('change')
      expect(wrapper.emitted('update:modelValue')).toEqual([[[picked]]])

      const zone = wrapper.get('.mist-pro-upload-zone')
      const transfer = { types: ['Files'], files: [invalidType, invalidSize, dropped, extra] }
      await zone.trigger('dragenter', { dataTransfer: transfer })
      expect(zone.classes()).toContain('mist-pro-upload-dragging')
      await zone.trigger('drop', { dataTransfer: transfer })
      expect(zone.classes()).not.toContain('mist-pro-upload-dragging')
      expect(wrapper.emitted('update:modelValue')).toEqual([[[picked]], [[picked, dropped]]])
      expect(wrapper.emitted('reject')?.[0]?.[0]).toMatchObject([
        { file: invalidType, reason: 'type' },
        { file: invalidSize, reason: 'size' },
        { file: extra, reason: 'count' },
      ])
      expect(wrapper.get('.mist-pro-upload-errors').text()).toContain('不支持此文件格式')
      await wrapper.get('button[aria-label="移除 报告.TXT"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[dropped]])

      await wrapper.setProps({ disabled: true })
      await zone.trigger('drop', { dataTransfer: transfer })
      expect(wrapper.emitted('update:modelValue')).toHaveLength(3)
      expect(wrapper.get('button[aria-label="移除 照片.png"]').attributes('disabled')).toBeDefined()
    } finally {
      wrapper.unmount()
    }
  })

  it('权限默认拒绝，禁用时不透传操作事件，隐藏时不渲染按钮', async () => {
    const keydown = vi.fn()
    const wrapper = mount(PermissionButton, {
      props: { deniedText: '没有发布权限' },
      attrs: { href: '/publish', onKeydown: keydown },
      slots: { default: '发布' },
    })
    try {
      expect(wrapper.get('button').attributes('disabled')).toBeDefined()
      expect(wrapper.get('button').text()).toBe('发布')
      expect(wrapper.find('button [inert]').exists()).toBe(false)
      expect(wrapper.get('small').text()).toBe('没有发布权限')
      wrapper.get('button').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      wrapper.get('button').element.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }))
      expect(wrapper.emitted('click')).toBeUndefined()
      expect(keydown).not.toHaveBeenCalled()
      await wrapper.setProps({ deniedBehavior: 'hide' })
      expect(wrapper.find('button').exists()).toBe(false)
      await wrapper.setProps({ allowed: true })
      await wrapper.get('button').trigger('click')
      expect(wrapper.emitted('click')).toHaveLength(1)
      await wrapper.setProps({ disabled: true })
      expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    } finally {
      wrapper.unmount()
    }
  })

  it('状态标签识别数字 0，对继承属性和未登记项使用回退', async () => {
    const wrapper = mount(StatusTag, { props: { status: 0, statuses: { 0: { label: '草稿', tone: 'info' } } } })
    try {
      expect(wrapper.text()).toBe('草稿')
      expect(wrapper.attributes('data-tone')).toBe('info')
      await wrapper.setProps({ status: 'toString' })
      expect(wrapper.text()).toBe('未知状态')
      expect(wrapper.attributes('data-tone')).toBe('neutral')
    } finally {
      wrapper.unmount()
    }
  })

  it('复制操作区分不可用和拒绝，而不会误报成功', async () => {
    const clipboard = vi.spyOn(navigator, 'clipboard', 'get')
    clipboard.mockReturnValue({} as Clipboard)
    const wrapper = mount(CopyText, { props: { text: 'MS-2026-014' } })
    try {
      await wrapper.get('button').trigger('click')
      expect(wrapper.emitted('copyError')).toEqual([['unavailable']])
      expect(wrapper.get('[role="status"]').text()).toContain('剪贴板不可用')

      const writeText = vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
      clipboard.mockReturnValue({ writeText } as unknown as Clipboard)
      await wrapper.get('button').trigger('click')
      expect(wrapper.emitted('copyError')).toEqual([['unavailable'], ['rejected']])
      expect(wrapper.get('[role="status"]').text()).toContain('复制失败')
      expect(wrapper.emitted('copied')).toBeUndefined()
    } finally {
      wrapper.unmount()
    }
  })

  it('复制仅更新最新一次仍有效的结果，卸载后丢弃未完成的回调', async () => {
    const pending: { resolve: () => void; reject: (error: Error) => void }[] = []
    const writeText = vi.fn(() => new Promise<void>((resolve, reject) => pending.push({ resolve, reject })))
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue({ writeText } as unknown as Clipboard)
    const onCopied = vi.fn()
    const wrapper = mount(CopyText, { props: { text: '项目编号' }, attrs: { onCopied } })
    await wrapper.get('button').trigger('click')
    await wrapper.get('button').trigger('click')
    pending[1]?.resolve()
    await flushPromises()
    pending[0]?.reject(new Error('迟到的失败'))
    await flushPromises()
    expect(wrapper.emitted('copied')).toEqual([['项目编号']])
    expect(wrapper.emitted('copyError')).toBeUndefined()
    expect(wrapper.get('[role="status"]').text()).toBe('已复制')

    await wrapper.get('button').trigger('click')
    await wrapper.setProps({ text: '新编号' })
    pending[2]?.resolve()
    await nextTick()
    expect(wrapper.get('[role="status"]').text()).toBe('')
    expect(onCopied).toHaveBeenCalledTimes(1)

    await wrapper.get('button').trigger('click')
    wrapper.unmount()
    pending[3]?.resolve()
    await flushPromises()
    expect(onCopied).toHaveBeenCalledTimes(1)
  })
})
