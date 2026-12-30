// @vitest-environment node
import { gzipSync } from 'node:zlib'
import { siteCatalog } from 'virtual:site-catalog'
import { describe, expect, it, vi } from 'vitest'
import { componentCatalog } from '../src/catalog'
import { initialJsBudget, measureInitialJs } from '../vite.site'

const chunk = (fileName: string, code: string, imports: string[] = [], extra: object = {}) =>
  ({ type: 'chunk' as const, fileName, code, imports, isEntry: false, ...extra })

const bundle = {
  'index.html': { type: 'asset' as const },
  'entry.js': chunk('entry.js', '入口'.repeat(100), ['a.js', 'b.js'], { isEntry: true, dynamicImports: ['lazy.js'] }),
  'a.js': chunk('a.js', 'a'.repeat(300), ['shared.js']),
  'b.js': chunk('b.js', 'b'.repeat(200), ['shared.js']),
  'shared.js': chunk('shared.js', 'c'.repeat(100), ['entry.js']),
  'lazy.js': chunk('lazy.js', 'd'.repeat(5000)),
}

function runBudget(budget: { raw: number; gzip: number }, output: object = bundle) {
  const plugin = initialJsBudget(budget)
  const info = vi.fn()
  ;(plugin.configResolved as (config: object) => void)({ logger: { info } })
  const { handler } = plugin.generateBundle as { handler: (this: object, options: object, bundle: object) => void }
  handler.call({ error: (message: string) => { throw new Error(message) } }, {}, output)
  return info.mock.calls.join('')
}

describe('首屏 JS 预算', () => {
  const counted = ['entry.js', 'a.js', 'b.js', 'shared.js'] as const

  it('累加入口与传递静态依赖，去重并排除懒加载', () => {
    const result = measureInitialJs(bundle)
    expect(result.files).toEqual(counted)
    expect(result.raw).toBe(1200)
    expect(result.gzip).toBe(counted.reduce((sum, file) => sum + gzipSync(bundle[file].code).length, 0))
  })

  it('报告实际体积，任一指标超出即失败', () => {
    const { raw, gzip } = measureInitialJs(bundle)
    expect(runBudget({ raw, gzip })).toContain(`原始 1,200 B / 1,200 B，gzip ${gzip} B / ${gzip} B`)
    expect(() => runBudget({ raw: raw - 1, gzip })).toThrow('超出预算')
    expect(() => runBudget({ raw, gzip: gzip - 1 })).toThrow('shared.js')
    expect(() => runBudget({ raw, gzip }, {})).toThrow('没有入口')
  })

  it('只作用于官网构建', () => {
    const apply = initialJsBudget({ raw: 1, gzip: 1 }).apply as (config: object, env: object) => boolean
    expect(apply({}, { command: 'build' })).toBe(true)
    expect(apply({}, { command: 'serve' })).toBe(false)
    expect(apply({ build: { lib: {} } }, { command: 'build' })).toBe(false)
  })
})

describe('首屏组件目录', () => {
  it('精简目录与完整目录一致', () => {
    expect(siteCatalog).toEqual(componentCatalog.map(({ key, name, label }) => [key, name, label]))
  })
})
