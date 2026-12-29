import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { ProForm, ProTable, VirtualList, VirtualTable } from '../src'

describe('增强组件', () => {
  it('ProForm 支持校验、提交、重置以及保留配置以外的值', async () => {
    const wrapper = mount(defineComponent({
      components: { ProForm },
      data: () => ({ model: { id: 42, name: '' } }),
      template: `<ProForm v-model="model" :fields="[{ name: 'name', label: '名称', required: true }]" />`,
    }), { attachTo: document.body })
    const form = wrapper.getComponent(ProForm)
    try {
      await wrapper.get('form').trigger('submit')
      await vi.waitFor(() => expect(form.emitted('finishFailed')).toHaveLength(1))
      expect(form.emitted('finish')).toBeUndefined()
      await wrapper.get('input').setValue('设计组')
      await wrapper.get('form').trigger('submit')
      await vi.waitFor(() => expect(form.emitted('finish')).toEqual([[{ id: 42, name: '设计组' }]]))
      await wrapper.get('button[type="button"]').trigger('click')
      expect(form.emitted('reset')).toEqual([[{ id: 42 }]])
    } finally {
      wrapper.unmount()
    }
  })

  it('ProTable 透传原生表格属性和作用域插槽，不把工具栏当作原生插槽', () => {
    const wrapper = mount(ProTable, {
      props: { title: '项目' },
      attrs: {
        rowKey: 'id',
        pagination: false,
        columns: [{ title: '名称', dataIndex: 'name' }],
        dataSource: [{ id: 42, name: 'Mistora' }],
      },
      slots: {
        toolbar: '<button>导出</button>',
        bodyCell: '<template #bodyCell="{ record, text }">{{ record.id }}: {{ text }}</template>',
      },
    })
    expect(wrapper.get('.mist-pro-table-heading').text()).toBe('项目')
    expect(wrapper.get('button').text()).toBe('导出')
    expect(wrapper.get('[data-row-key="42"]').text()).toContain('42: Mistora')
    expect(wrapper.find('.ant-pagination').exists()).toBe(false)
    wrapper.unmount()
  })
})

it('虚拟组件提供可替换的空状态，空列表不挂载任何数据行', () => {
  const wrapper = mount(defineComponent({
    components: { VirtualList, VirtualTable },
    template: `
      <VirtualList :items="[]"><template #empty>列表为空</template></VirtualList>
      <VirtualTable :columns="[{title:'名称', dataIndex:'name'}]" :data-source="[]">
        <template #empty>表格为空</template>
      </VirtualTable>`,
  }))
  expect(wrapper.text()).toContain('列表为空')
  expect(wrapper.text()).toContain('表格为空')
  expect(wrapper.findAll('[data-virtual-row]')).toHaveLength(0)
  wrapper.unmount()
})

it('虚拟表格的表头独立于表体，只跟随横向滚动', async () => {
  const wrapper = mount(VirtualTable, {
    props: {
      columns: [{ title: '金额', dataIndex: 'amount', align: 'right' }],
      dataSource: [{ amount: 100 }],
    },
  })
  try {
    const body = wrapper.get('[tabindex="0"]')
    const head = wrapper.get('.mist-virtual-table-head-viewport').element
    expect(body.find('[role="columnheader"]').exists()).toBe(false)
    body.element.scrollLeft = 120
    body.element.scrollTop = 48
    await body.trigger('scroll')
    expect(head.scrollLeft).toBe(120)
    expect(head.scrollTop).toBe(0)
  } finally {
    wrapper.unmount()
  }
})
