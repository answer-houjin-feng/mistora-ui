import { flushPromises, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { ConfigProvider, theme as antTheme } from 'ant-design-vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../demo/App.vue'
import * as library from '../src'
import { Modal as MistModal } from '../src/controls/Modal'
import { adminTemplateUrl } from '../demo/site/meta'
import { orderControls } from '../demo/site/orders/kits'
import { version } from '../package.json'
import { filterOrders, formatAmount, sampleOrders, summarize } from '../demo/site/orders/orders'
import { generateSfc } from '../demo/site/playground/sfc'

type Scope = Pick<DOMWrapper<Element>, 'get'>

let wrapper: VueWrapper | undefined

async function open(hash = '') {
  window.history.replaceState(null, '', `/${hash}`)
  wrapper = mount(App, { attachTo: document.body })
  await flushPromises()
  return wrapper
}

async function waitFor(selector: string) {
  await vi.waitFor(() => expect(wrapper!.find(selector).exists(), selector).toBe(true), { timeout: 8000 })
  return wrapper!.get(selector)
}

async function go(hash: string, selector: string) {
  window.location.hash = hash
  window.dispatchEvent(new HashChangeEvent('hashchange'))
  return waitFor(selector)
}

async function choose(scope: Scope, label: string) {
  await scope.get('.ant-select-selector').trigger('mousedown')
  const find = () => [...document.body.querySelectorAll<HTMLElement>('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')]
    .find(option => option.textContent === label)
  await vi.waitFor(() => expect(find()).toBeTruthy())
  find()!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  await flushPromises()
}

function mockClipboard(impl: (text: string) => Promise<void>) {
  const writeText = vi.fn(impl)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return writeText
}

const metric = (scope: Scope, name: string) => scope.get(`[data-metric="${name}"]`).text()
const all = summarize(sampleOrders)

beforeEach(() => { vi.spyOn(window, 'scrollTo').mockImplementation(() => {}) })
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('官网首页', () => {
  it('默认渲染无侧栏的落地页和主导航', async () => {
    const app = await open()
    expect(app.find('.sidebar').exists()).toBe(false)
    expect(app.get('h1').text()).toBe('Mistora UI')
    expect(app.get('.landing-lead').text()).toBe('给 Vue 后台换上玻璃主题')
    expect(app.findAll('.orders-row')).toHaveLength(3)
    expect(app.find('.orders-pager').exists()).toBe(false)
    expect(app.get('.landing-version').text()).toContain(`v${version}`)
    const nav = app.findAll('#site-nav a').map(link => link.attributes('href')!.split('?')[0])
    expect(nav).toEqual(['#components', '#playground', '#start', adminTemplateUrl])
    expect(adminTemplateUrl).toBe('https://github.com/answer-houjin-feng/mistora-admin')
    for (const scope of ['#site-nav', '.site-footer']) {
      const link = app.get(`${scope} a[href="${adminTemplateUrl}"]`)
      expect(link.text()).toBe('管理端模板')
      expect(link.attributes('rel')).toContain('noopener')
    }
    expect(app.get('.site-github').attributes('href')).toMatch(/^https:\/\/github\.com\//)
    expect(app.find('.hero, .glass-orbit').exists()).toBe(false)
    for (const link of app.findAll('a')) expect(link.attributes('href')).toMatch(/^(#[\w]+|https:\/\/)/)
  })

  it('复制安装命令，失败时给出提示', async () => {
    const app = await open()
    const writeText = mockClipboard(async () => {})
    await app.get('.install-copy').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith('npm install @mistora/ui')
    expect(app.get('.install-copy').text()).toContain('已复制')
    writeText.mockRejectedValueOnce(new Error('denied'))
    await app.get('.install-copy').trigger('click')
    await flushPromises()
    expect(app.get('.install-status').text()).toContain('复制失败')
  })

  it('筛选实时更新指标，切换原生 Ant 后保留输入并带到工作台', async () => {
    const app = await open()
    expect(metric(app, 'total')).toBe(formatAmount(all.total))
    await choose(app.get('.landing-stage'), '待付款')
    await app.get('.orders-search input').setValue('栖木')
    const expected = summarize(filterOrders(sampleOrders, { status: 'pending', keyword: '栖木' }))
    expect(metric(app, 'count')).toBe(String(expected.count))

    await app.get('[data-kit-option="ant"]').trigger('click')
    const native = await waitFor('[data-kit="ant"]')
    expect(native.element.closest('.mist-root')).toBeNull()
    expect(native.find('[class*="mist-"]').exists()).toBe(false)
    expect((native.get('.orders-search input').element as HTMLInputElement).value).toBe('栖木')
    expect(metric(native, 'total')).toBe(formatAmount(expected.total))

    await app.get('[data-action="toggle-mode"]').trigger('click')
    const href = app.get('[data-action="try"]').attributes('href')!
    expect(href).toContain('status=pending')
    expect(href).toContain('view=ant')
    expect(href).toContain('mode=dark')

    await go(href, '.lab')
    expect(document.title).toBe('在线试用 · Mistora UI')
    expect(app.get('.lab-panes').attributes('data-active')).toBe('ant')
    for (const pane of app.findAll('.lab-pane')) expect(metric(pane, 'total')).toBe(formatAmount(expected.total))
  })
})

describe('文档视图', () => {
  it('组件目录、深链与首页可以往返，并保留筛选和主题', async () => {
    const app = await open('#components')
    await waitFor('.catalog')
    expect(document.title).toBe('组件目录 · Mistora UI')
    expect(app.findAll('.catalog-link')).toHaveLength(50)
    expect(app.get(`.side-nav a[href="${adminTemplateUrl}"]`).text()).toBe('管理端模板')
    await app.get('[aria-label="暮紫"]').trigger('click')
    await app.get('.catalog-search input').setValue('虚拟')
    const count = app.findAll('.catalog-link').length
    expect(count).toBeLessThan(50)

    await go('#table', '.doc-heading')
    expect(document.title).toContain('VirtualTable')
    expect(app.get('.back-link').attributes('href')).toBe('#components')
    await app.findAll('.playground-header button')[1]!.trigger('click')
    expect(app.get('.code-block pre').text()).toContain('VirtualTable')

    await app.get('.theme-button').trigger('click')
    await go('#home', '.landing')
    expect(app.get('.site').attributes('data-theme')).toBe('dark')

    await go('#components', '.catalog')
    expect(app.findAll('.catalog-link')).toHaveLength(count)
    expect(app.get('.docs-root').attributes('style')).toContain('#6c48dd')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '/' }))
    expect(document.activeElement).toBe(app.get('.catalog-search input').element)

    await go('#start', '.start-card')
    expect(document.title).toBe('快速开始 · Mistora UI')
  }, 15000)
})

describe('在线主题工作台', () => {
  it('原生一侧在 MistProvider 之外，使用默认 ConfigProvider', async () => {
    const app = await open('#playground?mode=dark&accent=137b80')
    const native = await waitFor('[data-pane="ant"]')
    const mist = app.get('[data-pane="mist"]')
    expect(app.get('.site').element.closest('.mist-root')).toBeNull()
    expect(native.find('.ant-card').exists()).toBe(true)
    expect(native.find('[class*="mist-"]').exists()).toBe(false)
    expect(mist.find('.mist-root .mist-glass-card .mist-select').exists()).toBe(true)
    const [nativeProvider, mistProvider] = app.findAllComponents(ConfigProvider)
    expect(nativeProvider!.props('theme')).toEqual({ inherit: false, algorithm: antTheme.defaultAlgorithm })
    expect(mistProvider!.props('theme')?.algorithm).toBe(antTheme.darkAlgorithm)
    const hashOf = (pane: Scope) => pane.get('.ant-btn').classes().find(name => name.startsWith('css-'))
    expect(hashOf(native)).toBeTruthy()
    expect(hashOf(native)).not.toBe(hashOf(mist))

    await choose(native, '已成交')
    const dropdown = document.body.querySelector('.ant-select-dropdown')!
    expect(dropdown.className).not.toContain('mist-layer')
    const paid = summarize(filterOrders(sampleOrders, { status: 'paid', keyword: '' }))
    expect(metric(mist, 'total')).toBe(formatAmount(paid.total))
  })

  it('演示直接使用库导出的适配器', () => {
    for (const name of ['Button', 'Empty', 'Input', 'Select'] as const) expect(orderControls.mist[name], name).toBe(library[name])
    expect(MistModal).toBe(library.Modal)
  })

  it('回到首页后沿用工作台的自定义主题', async () => {
    const app = await open('#playground?mode=dark&accent=137b80&glass=0&blur=30&opacity=0.5')
    await waitFor('.lab')
    await go('#home', '.landing')
    const root = app.get('.landing .mist-root').element as HTMLElement
    expect(root.dataset.theme).toBe('dark')
    expect(root.dataset.glass).toBe('false')
    expect(root.style.getPropertyValue('--mist-accent')).toBe('#137b80')
    expect(root.style.getPropertyValue('--mist-opacity')).toBe('0.5')
    expect(app.get('.landing-stage-bar').text()).not.toContain('玻璃主题')
    expect(app.get('[data-action="try"]').attributes('href')).toContain('accent=137b80&glass=0&blur=30&opacity=0.5')
  })

  it('单栏查看原生 Ant 时提示并切回 Mistora', async () => {
    const app = await open('#playground?view=ant')
    await waitFor('.lab-hint')
    await app.get('[aria-label="青瓷"]').trigger('click')
    await app.get('[data-action="show-mist"]').trigger('click')
    expect(app.get('.lab-panes').attributes('data-active')).toBe('mist')
    expect(app.find('.lab-hint').exists()).toBe(false)
    expect(app.get('[data-pane="mist"] .mist-root').attributes('style')).toContain('#137b80')
  })

  it('两侧同步翻页，筛选后回到第一页', async () => {
    const app = await open('#playground')
    const mist = await waitFor('[data-pane="mist"]')
    const native = app.get('[data-pane="ant"]')
    const pageOf = (pane: Scope) => pane.get('[data-page]').text()
    const firstRow = (pane: Scope) => pane.get('.orders-row').text()
    expect(native.get('[aria-label="上一页"]').attributes('disabled')).toBeDefined()
    expect(native.find('.orders-pager .ant-btn').classes()).not.toContain('mist-control')
    expect(mist.find('.orders-pager .ant-btn').classes()).toContain('mist-control')

    await native.get('[aria-label="下一页"]').trigger('click')
    for (const pane of [native, mist]) {
      expect(pageOf(pane)).toBe('2 / 4')
      expect(firstRow(pane)).toContain(sampleOrders[5]!.id)
    }
    await mist.get('[aria-label="下一页"]').trigger('click')
    await mist.get('[aria-label="下一页"]').trigger('click')
    expect(native.findAll('.orders-row')).toHaveLength(sampleOrders.length - 15)
    expect(native.get('[aria-label="下一页"]').attributes('disabled')).toBeDefined()

    await mist.get('.orders-search input').setValue('MO')
    expect(pageOf(native)).toBe('1 / 4')
    await mist.get('[aria-label="下一页"]').trigger('click')
    await mist.get('.orders-search input').setValue('不存在')
    expect(pageOf(native)).toBe('1 / 1')
    expect(native.get('[aria-label="下一页"]').attributes('disabled')).toBeDefined()
  })

  it('非法分享参数不会破坏工作台', async () => {
    const app = await open('#playground?mode=x&accent=zzz&blur=500&opacity=-1&status=nope&view=x')
    await waitFor('.lab')
    expect(app.get('.lab-panes').attributes('data-active')).toBe('mist')
    expect(window.location.hash).toBe('#playground?mode=light&accent=385ce8&glass=1&blur=20&opacity=0.72')
  })

  it('两侧联动空结果与重置，切换单栏视图不丢输入', async () => {
    const app = await open('#playground')
    const mist = await waitFor('[data-pane="mist"]')
    const native = app.get('[data-pane="ant"]')
    await mist.get('.orders-search input').setValue('不存在的客户')
    for (const pane of [mist, native]) {
      expect(pane.find('.orders-empty').exists()).toBe(true)
      expect(metric(pane, 'total')).toBe('¥0')
    }
    await app.get('.lab-switcher [data-kit-option="ant"]').trigger('click')
    expect(native.classes()).toContain('is-active')
    expect(mist.classes()).not.toContain('is-active')
    expect((native.get('.orders-search input').element as HTMLInputElement).value).toBe('不存在的客户')

    await native.get('[data-action="reset-filter"]').trigger('click')
    expect(metric(mist, 'count')).toBe(String(all.count))
    expect((mist.get('.orders-search input').element as HTMLInputElement).value).toBe('')
  })

  it('订单详情弹层跟随各自的主题', async () => {
    const app = await open('#playground?mode=dark')
    const mist = await waitFor('[data-pane="mist"]')
    await mist.get('.orders-row').trigger('click')
    await vi.waitFor(() => expect(document.body.querySelector('.ant-modal-wrap.mist-layer-dark')?.textContent).toContain(sampleOrders[0]!.id))
    await app.get('[data-pane="ant"] .orders-row').trigger('click')
    await vi.waitFor(() => expect(document.body.querySelectorAll('.ant-modal-wrap')).toHaveLength(2))
    expect(document.body.querySelectorAll('.ant-modal-wrap.mist-layer')).toHaveLength(1)
  })

  it('主题参数实时生效，同步到代码和地址，刷新后恢复', async () => {
    let app = await open('#playground')
    await waitFor('.lab')
    const root = () => app.get('[data-pane="mist"] .mist-root').element as HTMLElement
    await app.get('[data-mode="dark"]').trigger('click')
    await app.get('[aria-label="青瓷"]').trigger('click')
    await app.get('#lab-blur').setValue('30')
    await app.get('#lab-opacity').setValue('0.5')
    expect(root().dataset.theme).toBe('dark')
    expect(root().style.getPropertyValue('--mist-accent')).toBe('#137b80')
    expect(root().style.getPropertyValue('--mist-blur')).toBe('30px')
    expect(root().style.getPropertyValue('--mist-opacity')).toBe('0.5')

    const expected = generateSfc({ mode: 'dark', accent: '#137b80', glass: true, blur: 30, opacity: 0.5 })
    expect(app.get('.lab-code pre').element.textContent).toBe(expected)
    const writeText = mockClipboard(async () => {})
    await app.get('[data-action="copy-code"]').trigger('click')
    expect(writeText).toHaveBeenLastCalledWith(expected)

    await app.get('[role="switch"]').trigger('click')
    expect(root().dataset.glass).toBe('false')
    expect(app.get('#lab-blur').attributes('disabled')).toBeDefined()
    await app.get('[data-action="share"]').trigger('click')
    const shared = writeText.mock.lastCall![0]
    expect(shared.endsWith(window.location.hash)).toBe(true)

    app.unmount()
    app = await open(new URL(shared).hash)
    await waitFor('.lab')
    expect(root().dataset.glass).toBe('false')
    expect(root().style.getPropertyValue('--mist-accent')).toBe('#137b80')

    await app.get('.lab-controls').trigger('reset')
    expect(root().dataset.theme).toBe('light')
    expect(root().dataset.glass).toBe('true')
    expect(root().style.getPropertyValue('--mist-blur')).toBe('20px')
  })

  it('复制失败时提供可手动复制的链接和提示', async () => {
    const app = await open('#playground')
    await waitFor('.lab')
    mockClipboard(async () => { throw new Error('denied') })
    await app.get('[data-action="share"]').trigger('click')
    await flushPromises()
    expect(app.get('.lab-share').text()).toContain('复制失败')
    expect((app.get('.lab-share-input').element as HTMLInputElement).value).toContain('#playground?mode=light')
    await app.get('[data-action="copy-code"]').trigger('click')
    await flushPromises()
    expect(app.get('.lab-code .lab-feedback').text()).toContain('复制失败')
  })
})
