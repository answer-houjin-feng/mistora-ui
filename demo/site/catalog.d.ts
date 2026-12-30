// 由 vite.site.ts 在构建时从 src/catalog.ts 生成，首页只携带深链和名称。
declare module 'virtual:site-catalog' {
  import type { ComponentKey } from '@mistora/ui/catalog'

  export const siteCatalog: readonly (readonly [key: ComponentKey, name: string, label: string])[]
}
