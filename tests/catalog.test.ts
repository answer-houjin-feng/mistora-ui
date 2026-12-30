import { compileString } from 'sass'
import { describe, expect, it } from 'vitest'
import { parse } from 'vue/compiler-sfc'
import { pages } from '../demo/content'
import { componentCatalog } from '../src/catalog'
import * as library from '../src'

describe('组件目录', () => {
  it('复制到宿主的示例不依赖 Sass 或仓库内的样式文件', () => {
    for (const page of Object.values(pages)) {
      const { descriptor, errors } = parse(page.code, { filename: `${page.name}.vue` })
      expect(errors).toEqual([])
      expect(descriptor.scriptSetup?.content).toContain("import '@mistora/ui/style.css'")
      for (const style of descriptor.styles) {
        expect(style.lang).toBeUndefined()
        expect(style.src).toBeUndefined()
        expect(style.scoped).toBe(true)
        compileString(style.content, { syntax: 'css' })
      }
    }
  })

  it('与公共入口一一对应，且没有重复计数', () => {
    const names = componentCatalog.map(item => item.name)
    expect(names).toHaveLength(50)
    expect(new Set(componentCatalog.map(item => item.key)).size).toBe(names.length)
    expect(Object.keys(library).sort()).toEqual([...names].sort())
    expect(new Set(Object.values(library)).size).toBe(names.length)
    for (const name of names) {
      const component = library[name] as { setup?: unknown; render?: unknown }
      expect(component.setup ?? component.render, name).toBeTruthy()
    }
    expect(componentCatalog.filter(item => item.kind === 'ant')).toHaveLength(29)
  })
})
