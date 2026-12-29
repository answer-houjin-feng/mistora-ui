import { describe, expect, it } from 'vitest'
import { componentCatalog } from '../src/catalog'
import * as library from '../src'

describe('组件目录', () => {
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
