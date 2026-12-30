import { compile, compileString } from 'sass'
import { describe, expect, it } from 'vitest'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import { scenarioEntries } from '../demo/site/home/scenarios'
import { homeTitle, installLine, repositoryUrl } from '../demo/site/meta'
import { clampPage, defaultFilter, filterOrders, pageCount, formatAmount, keywordLimit, sampleOrders, summarize, trendDays } from '../demo/site/orders/orders'
import { generateSfc } from '../demo/site/playground/sfc'
import { parseRoute, routeTitle } from '../demo/site/router'
import { parsePlayground, serializePlayground, type PlaygroundState } from '../demo/site/share'
import { createSiteState } from '../demo/site/state'
import { defaultTheme, withMode, type ThemeConfig } from '../demo/site/theme'
import { componentCatalog } from '../src/catalog'
import * as library from '../src'

const custom: ThemeConfig = { mode: 'dark', accent: '#137b80', glass: false, blur: 32, opacity: 0.46 }
const queryOf = (hash: string) => hash.slice(hash.indexOf('?') + 1)

describe('站点路由', () => {
  it('默认进入首页，保留全部文档深链', () => {
    for (const hash of ['', '#', '#home', '#missing', '#toString']) expect(parseRoute(hash)).toEqual({ name: 'home' })
    expect(parseRoute('#components')).toEqual({ name: 'docs', view: 'components' })
    expect(parseRoute('#start')).toEqual({ name: 'docs', view: 'start' })
    expect(parseRoute('#playground?mode=dark')).toEqual({ name: 'playground', query: 'mode=dark' })
    expect(componentCatalog).toHaveLength(50)
    for (const { key, name } of componentCatalog) {
      const route = parseRoute(`#${key}`)
      expect(route).toEqual({ name: 'docs', view: key })
      expect(routeTitle(route)).toContain(name)
    }
  })

  it('非首页标题随路由变化', () => {
    const titles = ['#home', '#components', '#start', '#playground', '#proTable'].map(hash => routeTitle(parseRoute(hash)))
    expect(titles[0]).toBe(homeTitle)
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('场景入口覆盖业务表格、指令面板和虚拟滚动', () => {
    const keys = scenarioEntries.flatMap(entry => entry.components.map(item => item.key))
    expect(keys).toEqual(expect.arrayContaining(['proTable', 'spotlight', 'table']))
    expect(installLine).toBe('npm install @mistora/ui')
    expect(repositoryUrl).toMatch(/^https:\/\/github\.com\/[\w-]+\/[\w.-]+(?<!\.git)$/)
  })
})

describe('订单示例数据', () => {
  it('指标与走势都由筛选结果计算', () => {
    const paid = filterOrders(sampleOrders, { status: 'paid', keyword: '' })
    const stats = summarize(paid)
    expect(paid.length).toBeGreaterThan(0)
    expect(paid.every(order => order.status === 'paid')).toBe(true)
    expect(stats.total).toBe(paid.reduce((sum, order) => sum + order.amount, 0))
    expect(stats.average).toBe(Math.round(stats.total / paid.length))
    expect(stats.trend).toHaveLength(trendDays.length)
    expect(stats.trend.reduce((sum, point) => sum + point.value, 0)).toBe(stats.total)
    expect(formatAmount(12345)).toBe('¥12,345')
  })

  it('关键词不区分大小写，无匹配时指标归零', () => {
    expect(filterOrders(sampleOrders, { status: 'all', keyword: ' mo-2418 ' }).map(order => order.id)).toEqual(['MO-2418'])
    const none = summarize(filterOrders(sampleOrders, { status: 'cancelled', keyword: '' }))
    expect(none).toMatchObject({ total: 0, count: 0, average: 0 })
  })

  it('页码始终落在有效范围内', () => {
    expect(pageCount(0, 5)).toBe(1)
    expect(pageCount(11, 5)).toBe(3)
    expect(clampPage(9, 11, 5)).toBe(3)
    expect(clampPage(0, 11, 5)).toBe(1)
    expect(clampPage(3, 0, 5)).toBe(1)
  })
})

describe('工作台分享参数', () => {
  it('完整往返主题、筛选和视图', () => {
    const state: PlaygroundState = { theme: custom, filter: { status: 'pending', keyword: '青岚 & co' }, kit: 'ant' }
    const hash = serializePlayground(state)
    expect(hash.startsWith('#playground?')).toBe(true)
    expect(parsePlayground(queryOf(hash))).toEqual(state)
  })

  it('忽略未知参数，非法值回落到默认配置', () => {
    expect(parsePlayground('')).toBeNull()
    expect(parsePlayground('foo=bar')).toBeNull()
    expect(parsePlayground(`q=${'a'.repeat(600)}`)).toBeNull()
    const parsed = parsePlayground(new URLSearchParams({
      mode: 'neon', accent: 'red;background:url(x)', glass: 'maybe', blur: '999', opacity: '1e-1', status: '__proto__', view: 'x',
    }).toString())
    expect(parsed).toEqual({ theme: defaultTheme(), filter: defaultFilter(), kit: 'mist' })
    expect(parsePlayground('blur=-4&opacity=0')?.theme).toMatchObject({ blur: 20, opacity: 0.72 })
    const keyword = parsePlayground(new URLSearchParams({ q: `\u0000\u202e${'长'.repeat(40)}` }).toString())!.filter.keyword
    expect(keyword).toBe('长'.repeat(keywordLimit))
  })

  it('全站明暗与工作台同步，手动透明度保持不变', () => {
    const site = createSiteState()
    site.toggleMode()
    expect(site.playground.theme).toEqual(defaultTheme('dark'))
    expect(site.playgroundHref.value).toContain('mode=dark')
    expect(withMode(custom, 'light').opacity).toBe(0.46)
  })
})

describe('生成的 Vue 单文件组件', () => {
  it('与当前配置一致，可编译且只依赖公开入口', () => {
    const code = generateSfc(custom, 'shipping')
    const { descriptor, errors } = parse(code, { filename: 'OrderBoard.vue' })
    expect(errors).toEqual([])
    const script = compileScript(descriptor, { id: 'board' })
    const template = compileTemplate({ source: descriptor.template!.content, filename: 'OrderBoard.vue', id: 'board', compilerOptions: { bindingMetadata: script.bindings } })
    expect(template.errors).toEqual([])
    expect(script.content).toContain("const theme = { mode: 'dark', accent: '#137b80', glass: false, blur: 32, opacity: 0.46 } as const")
    expect(descriptor.template!.content).toContain('<MistProvider v-bind="theme"')
    expect(script.content).toContain("ref('shipping')")
    expect(script.content).toContain("import '@mistora/ui/style.css'")
    const imported = /import \{([^}]+)\} from '@mistora\/ui'/.exec(script.content)![1]!.split(',').map(name => name.trim())
    for (const name of imported) expect(library).toHaveProperty(name)
    expect(descriptor.styles[0]!.lang).toBeUndefined()
    expect(() => compileString(descriptor.styles[0]!.content, { syntax: 'css' })).not.toThrow()
  })

  it('拒绝把未校验的值写进源码', () => {
    const hostile = { ...defaultTheme(), accent: '"><script>alert(1)</script>', blur: Number.NaN }
    const code = generateSfc(hostile, "'); alert(1); ('" as never)
    expect(code).not.toContain('alert(1)')
    expect(code).toContain("accent: '#385ce8'")
    expect(code).toContain('blur: 20')
  })
})

describe('首页样式', () => {
  it('入场动画结束后不保留填充状态', () => {
    const { css } = compile('demo/site/styles/_home.scss')
    const rules = [...css.matchAll(/animation: rise[^;]+;/g)].map(match => match[0])
    expect(rules).toHaveLength(2)
    for (const rule of rules) expect(rule).toMatch(/backwards;$/)
  })
})
