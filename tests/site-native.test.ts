import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { Card, ConfigProvider, Tag, theme as antTheme } from 'ant-design-vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../demo/App.vue'
import HomeView from '../demo/site/home/HomeView.vue'
import { loadedNativeKit, loadNativeKit } from '../demo/site/orders/native'
import { nativeKit } from '../demo/site/orders/nativeKit'
import OrderDetail from '../demo/site/orders/OrderDetail.vue'
import { filterOrders, formatAmount, sampleOrders, summarize } from '../demo/site/orders/orders'
import { createSiteState } from '../demo/site/state'

// 保留真实的加载器，只把网络请求换成可手动放行的闸门。
const network = vi.hoisted(() => ({ request: vi.fn<() => Promise<void>>() }))
vi.mock('../demo/site/orders/native', async importOriginal => {
  const actual = await importOriginal<typeof import('../demo/site/orders/native')>()
  const loadNativeKit = () => actual.loadNativeKit(async () => {
    await network.request()
    return import('../demo/site/orders/nativeKit')
  })
  return { ...actual, loadNativeKit, preloadNativeKit: () => { loadNativeKit().catch(() => {}) } }
})

let wrapper: VueWrapper | undefined
let release: () => void
let fail: () => void

function hold() {
  const gate = new Promise<void>((resolve, reject) => {
    release = resolve
    fail = () => reject(new Error('offline'))
  })
  gate.catch(() => {})
  network.request.mockImplementation(() => gate)
}

async function settle(outcome: 'ok' | 'fail' = 'ok') {
  if (outcome === 'ok') release()
  else fail()
  await flushPromises()
}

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

const option = (kit: 'ant' | 'mist') => wrapper!.get<HTMLButtonElement>(`.landing [data-kit-option="${kit}"]`)
const shown = () => wrapper!.get('.landing [data-kit]').attributes('data-kit')
const label = () => wrapper!.get('.landing-stage-bar [role="status"]').text()
const search = () => wrapper!.get<HTMLInputElement>('.landing .orders-search input')

async function openHome(realTransition = false) {
  const state = createSiteState()
  const setKit = vi.spyOn(state, 'setKit')
  wrapper = mount(HomeView, { props: { state }, attachTo: document.body, global: { stubs: { transition: !realTransition } } })
  await flushPromises()
  return { state, setKit }
}

const row = () => wrapper!.get<HTMLButtonElement>('.landing .orders-row')
const combobox = () => wrapper!.get<HTMLInputElement>('.landing .orders-status input')
const dialog = () => document.body.querySelector<HTMLElement>('.ant-modal-wrap')

async function openDetail() {
  row().element.focus()
  await row().trigger('click')
  await vi.waitFor(() => expect(dialog()?.contains(document.activeElement)).toBe(true))
  return dialog()!
}

async function closeDetail() {
  dialog()!.querySelector<HTMLButtonElement>('.ant-modal-footer button')!.click()
  await flushPromises()
}

async function openStatus() {
  await wrapper!.get('.landing .ant-select-selector').trigger('mousedown')
  combobox().element.focus()
  await vi.waitFor(() => expect(document.body.querySelector('.ant-select-item-option')).toBeTruthy())
  expect(combobox().attributes('aria-expanded')).toBe('true')
}

async function pickStatus(text: string) {
  const item = [...document.body.querySelectorAll<HTMLElement>('.ant-select-item-option')].find(node => node.textContent === text)
  item!.click()
  await flushPromises()
}

const fire = (target: EventTarget, type: string, init: MouseEventInit = {}) =>
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, ...init }))
const nextFrame = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve)))

// 按浏览器顺序模拟一次指针点击：按下后先让出事件循环，再抬起并触发 click。
async function press(target: HTMLElement) {
  expect(fire(target, 'pointerdown')).toBe(true)
  if (fire(target, 'mousedown')) target.focus()
  await flushPromises()
}
async function releaseOn(target: HTMLElement) {
  fire(target, 'pointerup')
  fire(target, 'mouseup')
  fire(target, 'click')
  await flushPromises()
}

async function deferWithStatus() {
  const home = await openHome()
  await option('ant').trigger('click')
  await openStatus()
  await settle()
  expect(shown()).toBe('mist')
  return home
}

function expectRealNative(scope: VueWrapper) {
  expect(scope.findComponent(Card).exists()).toBe(true)
  expect(scope.findAllComponents(Tag).length).toBeGreaterThan(0)
  expect(scope.findComponent(ConfigProvider).props('theme')).toEqual({ inherit: false, algorithm: antTheme.defaultAlgorithm })
}

beforeEach(() => {
  loadedNativeKit.value = undefined
  network.request.mockReset()
  hold()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(async () => {
  wrapper?.unmount()
  wrapper = undefined
  await settle()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('原生对照按需加载', () => {
  it('默认首页不请求原生组件，筛选立即可用', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'requestAnimationFrame'] })
    window.history.replaceState(null, '', '/')
    wrapper = mount(App, { attachTo: document.body })
    await search().setValue('栖木')
    expect(wrapper.get('[data-metric="count"]').text()).toBe('1')
    await option('mist').trigger('pointerenter')
    await option('mist').trigger('focus')
    await vi.advanceTimersByTimeAsync(30_000)
    expect(network.request).not.toHaveBeenCalled()
    expect(loadedNativeKit.value).toBeUndefined()
  })

  it.each(['pointerenter', 'focus'])('%s 时预热，但不切换', async event => {
    await open()
    await option('ant').trigger(event)
    expect(network.request).toHaveBeenCalledTimes(1)
    await settle()
    expect(loadedNativeKit.value).toBe(nativeKit)
    expect(shown()).toBe('mist')
    await option('ant').trigger('click')
    expect(shown()).toBe('ant')
    expect(network.request).toHaveBeenCalledTimes(1)
  })

  it('首次点击即生效，等待期间保留面板、筛选和焦点', async () => {
    const app = await open()
    await search().setValue('栖木')
    const panel = app.get('[data-kit="mist"]').element
    option('ant').element.focus()
    await option('ant').trigger('click')

    expect(app.get('[data-kit="mist"]').element).toBe(panel)
    expect(label()).toContain('正在加载')
    expect(option('ant').attributes('aria-busy')).toBe('true')
    expect(option('ant').attributes('disabled')).toBeUndefined()
    expect(document.activeElement).toBe(option('ant').element)

    await settle()
    expect(shown()).toBe('ant')
    expectRealNative(app)
    expect(option('ant').attributes('aria-pressed')).toBe('true')
    expect(option('ant').attributes('aria-busy')).toBeUndefined()
    expect(document.activeElement).toBe(option('ant').element)
    expect(search().element.value).toBe('栖木')
    const expected = summarize(filterOrders(sampleOrders, { status: 'all', keyword: '栖木' }))
    expect(app.get('[data-metric="total"]').text()).toBe(formatAmount(expected.total))
  })

  it('等待期间继续输入，切换后焦点留在输入框', async () => {
    await open()
    await option('ant').trigger('click')
    search().element.focus()
    await search().setValue('MO-24')
    search().element.setSelectionRange(2, 2)
    await settle()
    expect(shown()).toBe('ant')
    expect(search().element.value).toBe('MO-24')
    expect(document.activeElement).toBe(search().element)
    expect(search().element.selectionStart).toBe(2)
  })

  it('等待期间打开订单详情，关闭后才切换且焦点回到订单行', async () => {
    // 弹窗的焦点归还和 afterClose 依赖真实过渡。
    const { setKit } = await openHome(true)
    await search().setValue('MO-24')
    await option('ant').trigger('click')
    const opened = await openDetail()
    await settle()
    expect(loadedNativeKit.value).toBe(nativeKit)
    expect(shown()).toBe('mist')
    expect(dialog()).toBe(opened)
    expect(opened.contains(document.activeElement)).toBe(true)
    expect(setKit).not.toHaveBeenCalled()

    await closeDetail()
    await vi.waitFor(() => expect(shown()).toBe('ant'))
    expect(search().element.value).toBe('MO-24')
    expect(document.activeElement).toBe(row().element)

    await openStatus()
    await pickStatus('已成交')
    expect(setKit.mock.calls).toEqual([['ant']])
  })

  it('等待期间展开状态下拉，选定后才切换并保留筛选和焦点', async () => {
    const { state, setKit } = await openHome()
    // 暂缓期间改选 Mistora，关闭下拉后不切换。
    await option('ant').trigger('click')
    await openStatus()
    await settle()
    await option('mist').trigger('click')
    await pickStatus('待付款')
    expect(shown()).toBe('mist')
    expect(setKit.mock.calls).toEqual([['mist']])

    setKit.mockClear()
    loadedNativeKit.value = undefined
    hold()
    await option('ant').trigger('click')
    await openStatus()
    await settle()
    expect(loadedNativeKit.value).toBe(nativeKit)
    expect(shown()).toBe('mist')
    expect(combobox().attributes('aria-expanded')).toBe('true')
    expect(setKit).not.toHaveBeenCalled()

    await pickStatus('已成交')
    expect(shown()).toBe('ant')
    expect(state.playground.filter.status).toBe('paid')
    expect(wrapper!.get('.orders-status').text()).toContain('已成交')
    expect(document.activeElement).toBe(combobox().element)

    await openStatus()
    await pickStatus('配送中')
    expect(state.playground.filter.status).toBe('shipping')
    expect(setKit.mock.calls).toEqual([['ant']])
  })

  it('下拉展开时直接点订单行，详情保持打开直到关闭', async () => {
    const { setKit } = await deferWithStatus()
    const target = row().element
    await press(target)
    expect(combobox().attributes('aria-expanded')).toBe('false')
    expect(row().element).toBe(target)
    await releaseOn(target)
    await nextFrame()
    await vi.waitFor(() => expect(dialog()?.textContent).toContain(sampleOrders[0]!.id))
    expect(shown()).toBe('mist')
    expect(setKit).not.toHaveBeenCalled()

    wrapper!.findComponent(OrderDetail).vm.$emit('closed')
    await flushPromises()
    expect(shown()).toBe('ant')
    expect(setKit.mock.calls).toEqual([['ant']])
  })

  it('下拉展开时直接点搜索框，切换后焦点留在搜索框', async () => {
    const { setKit } = await deferWithStatus()
    const target = search().element
    await press(target)
    expect(shown()).toBe('mist')
    await releaseOn(target)
    expect(shown()).toBe('ant')
    expect(document.activeElement).toBe(search().element)
    expect(setKit.mock.calls).toEqual([['ant']])
  })

  it('按住订单行期间资源到达，点击完成后先打开详情', async () => {
    await openHome()
    await option('ant').trigger('click')
    const target = row().element
    await press(target)
    await settle()
    expect(loadedNativeKit.value).toBe(nativeKit)
    expect(shown()).toBe('mist')
    await releaseOn(target)
    await vi.waitFor(() => expect(dialog()).toBeTruthy())
    expect(shown()).toBe('mist')
  })

  it('下拉展开时直接点 Mistora 取消，不会闪到 Ant', async () => {
    const { setKit } = await deferWithStatus()
    const target = option('mist').element
    await press(target)
    expect(setKit).not.toHaveBeenCalled()
    await releaseOn(target)
    await nextFrame()
    expect(shown()).toBe('mist')
    expect(setKit.mock.calls).toEqual([['mist']])
  })

  it.each(['pointerup', 'pointercancel'])('没有 click 时由 %s 解除暂缓', async type => {
    const { setKit } = await deferWithStatus()
    await press(row().element)
    expect(shown()).toBe('mist')
    fire(document.body, type)
    await nextFrame()
    expect(shown()).toBe('ant')
    expect(setKit.mock.calls).toEqual([['ant']])
  })

  it('用指针选择下拉项或按 Escape 收起后正常切换', async () => {
    const { state } = await deferWithStatus()
    const item = [...document.body.querySelectorAll<HTMLElement>('.ant-select-item-option')].find(node => node.textContent === '已成交')!
    await press(item)
    await releaseOn(item)
    expect(shown()).toBe('ant')
    expect(state.playground.filter.status).toBe('paid')

    await option('mist').trigger('click')
    loadedNativeKit.value = undefined
    hold()
    await option('ant').trigger('click')
    await openStatus()
    await settle()
    expect(shown()).toBe('mist')
    await combobox().trigger('keydown', { key: 'Escape', keyCode: 27, which: 27 })
    await flushPromises()
    expect(shown()).toBe('ant')
  })

  it('按住期间离开页面，抬起后不再切换', async () => {
    const { setKit } = await deferWithStatus()
    await press(row().element)
    wrapper!.unmount()
    wrapper = undefined
    await releaseOn(document.body)
    await nextFrame()
    expect(setKit).not.toHaveBeenCalled()
  })

  it('等待期间切回 Mistora，迟到的结果不会覆盖', async () => {
    const app = await open()
    await option('ant').trigger('click')
    await option('ant').trigger('click')
    await option('mist').trigger('click')
    expect(label()).not.toContain('正在加载')
    await settle()
    expect(shown()).toBe('mist')
    expect(option('mist').attributes('aria-pressed')).toBe('true')
    expect(app.get('[data-action="try"]').attributes('href')).not.toContain('view=ant')
    expect(network.request).toHaveBeenCalledTimes(1)
  })

  it('快速往返后以最后一次选择为准，只请求一次', async () => {
    await open()
    for (const kit of ['ant', 'mist', 'ant', 'mist', 'ant'] as const) await option(kit).trigger('click')
    await settle()
    expect(shown()).toBe('ant')
    expect(network.request).toHaveBeenCalledTimes(1)
    await option('mist').trigger('click')
    expect(shown()).toBe('mist')
    await option('ant').trigger('click')
    expect(shown()).toBe('ant')
  })

  it('加载失败时保留 Mistora，可重试或刷新', async () => {
    const app = await open()
    await search().setValue('栖木')
    await option('ant').trigger('click')
    await settle('fail')
    expect(shown()).toBe('mist')
    expect(label()).toContain('加载失败')

    const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {})
    await app.get('[data-action="reload-native"]').trigger('click')
    expect(reload).toHaveBeenCalledTimes(1)

    hold()
    await app.get('[data-action="retry-native"]').trigger('click')
    expect(document.activeElement).toBe(option('ant').element)
    expect(label()).toContain('正在加载')
    await settle()
    expect(shown()).toBe('ant')
    expect(search().element.value).toBe('栖木')
    expect(network.request).toHaveBeenCalledTimes(2)
  })

  it('已放弃的请求失败时不打扰当前面板', async () => {
    await open()
    await option('ant').trigger('click')
    await option('mist').trigger('click')
    await settle('fail')
    expect(shown()).toBe('mist')
    expect(label()).not.toContain('加载失败')
  })

  it('真实加载器合并并发请求，失败后可重新加载', async () => {
    const actual = await vi.importActual<typeof import('../demo/site/orders/native')>('../demo/site/orders/native')
    await expect(actual.loadNativeKit(() => Promise.reject(new Error('offline')))).rejects.toThrow('offline')
    expect(actual.loadedNativeKit.value).toBeUndefined()
    const first = actual.loadNativeKit()
    expect(actual.loadNativeKit()).toBe(first)
    expect(await first).toBe(nativeKit)
    expect(await loadNativeKit()).toBe(nativeKit)
  })
})

describe('工作台的原生对照', () => {
  it('随路由同步就绪，不发起额外请求，回首页后可直接切换', async () => {
    const app = await open('#playground?view=ant')
    await waitFor('.lab')
    const pane = app.get('[data-pane="ant"]')
    expect(pane.find('[data-kit="ant"] .ant-card').exists()).toBe(true)
    expect(pane.findAll('.ant-tag')).toHaveLength(5)
    expectRealNative(app)

    await go('#home', '.landing')
    expect(shown()).toBe('ant')
    await option('mist').trigger('click')
    await option('ant').trigger('click')
    expect(shown()).toBe('ant')
    expect(network.request).not.toHaveBeenCalled()
  })

  it('首页加载途中进入工作台，迟到的结果不改变工作台选择', async () => {
    const app = await open()
    await option('ant').trigger('click')
    await go('#playground', '.lab')
    expect(app.find('[data-pane="ant"] .ant-card').exists()).toBe(true)
    await app.get('.lab-switcher [data-kit-option="ant"]').trigger('click')
    await app.get('.lab-switcher [data-kit-option="mist"]').trigger('click')
    await settle()
    expect(app.get('.lab-panes').attributes('data-active')).toBe('mist')
  })

  it('进入首页时已选原生但组件未就绪，先显示 Mistora 再切换', async () => {
    const state = createSiteState()
    state.setKit('ant')
    wrapper = mount(HomeView, { props: { state }, attachTo: document.body })
    await flushPromises()
    expect(shown()).toBe('mist')
    expect(option('mist').attributes('aria-pressed')).toBe('true')
    await settle()
    expect(shown()).toBe('ant')
    expect(state.playground.kit).toBe('ant')
  })
})

describe('订单详情加载失败', () => {
  // 需要全新的模块缓存，放在最后以免影响其他用例。
  it('详情代码加载失败时解除暂缓并提示重试', async () => {
    const path = '../demo/site/orders/OrderDetail.vue'
    let offline = true
    let failDetail!: () => void
    const gate = new Promise<void>(resolve => { failDetail = resolve })
    vi.resetModules()
    vi.doMock(path, async importOriginal => {
      await gate
      if (offline) throw new Error('offline')
      return importOriginal()
    })
    try {
      const { default: FreshHome } = await import('../demo/site/home/HomeView.vue')
      const state = createSiteState()
      wrapper = mount(FreshHome, { props: { state }, attachTo: document.body, global: { config: { errorHandler: () => {} } } })
      await option('ant').trigger('click')
      await row().trigger('click')
      await settle()
      expect(shown()).toBe('mist')
      failDetail()
      await vi.waitFor(() => expect(shown()).toBe('ant'))
      expect(wrapper.get('.orders-foot [role="alert"]').text()).toContain('重试')

      await search().setValue('MO-24')
      expect(search().element.value).toBe('MO-24')
      offline = false
      await row().trigger('click')
      await vi.waitFor(() => expect(dialog()?.textContent).toContain(sampleOrders[0]!.id))
      expect(wrapper.find('.orders-foot [role="alert"]').exists()).toBe(false)
    } finally {
      vi.doUnmock(path)
      vi.resetModules()
    }
  })
})
