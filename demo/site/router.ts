import type { ComponentKey } from '@mistora/ui/catalog'
import { findComponent, homeTitle } from './meta'

export type DocsRoute = 'components' | 'start' | ComponentKey
export type Route =
  | { name: 'home' }
  | { name: 'playground'; query: string }
  | { name: 'docs'; view: DocsRoute }

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#/, '')
  const split = raw.indexOf('?')
  const path = split < 0 ? raw : raw.slice(0, split)
  if (path === 'playground') return { name: 'playground', query: split < 0 ? '' : raw.slice(split + 1) }
  if (path === 'components' || path === 'start') return { name: 'docs', view: path }
  const entry = findComponent(path)
  return entry ? { name: 'docs', view: entry.key } : { name: 'home' }
}

export function routeTitle(route: Route): string {
  if (route.name === 'home') return homeTitle
  if (route.name === 'playground') return '在线试用 · Mistora UI'
  if (route.view === 'components') return '组件目录 · Mistora UI'
  if (route.view === 'start') return '快速开始 · Mistora UI'
  const entry = findComponent(route.view)!
  return `${entry.name} ${entry.label} · Mistora UI`
}
