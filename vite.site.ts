import { gzipSync } from 'node:zlib'
import type { Logger, Plugin, Rollup } from 'vite'
import { componentCatalog } from './src/catalog'

/** 官网首屏只需要组件的深链和名称，分类与描述留给按需加载的文档页。 */
export function siteCatalog(): Plugin {
  const id = 'virtual:site-catalog'
  const resolved = `\0${id}`
  return {
    name: 'site-catalog',
    resolveId: source => source === id ? resolved : undefined,
    load(source) {
      if (source !== resolved) return
      const rows = componentCatalog.map(({ key, name, label }) => [key, name, label])
      return `export const siteCatalog = ${JSON.stringify(rows)}`
    },
  }
}

export interface SizeBudget {
  raw: number
  gzip: number
}

type BundleItem =
  | { type: 'asset' }
  | { type: 'chunk'; fileName: string; isEntry: boolean; code: string; imports: readonly string[] }

/** 统计入口及其全部静态依赖；dynamicImports 属于按需加载，不计入。 */
export function measureInitialJs(bundle: Record<string, BundleItem>) {
  const queue = Object.values(bundle).flatMap(item => item.type === 'chunk' && item.isEntry ? [item.fileName] : [])
  const files = new Set<string>()
  let raw = 0
  let gzip = 0
  while (queue.length) {
    const file = queue.shift()!
    const chunk = bundle[file]
    if (files.has(file) || chunk?.type !== 'chunk') continue
    files.add(file)
    raw += Buffer.byteLength(chunk.code)
    gzip += gzipSync(chunk.code).length
    queue.push(...chunk.imports)
  }
  return { files: [...files], raw, gzip }
}

const format = (bytes: number) => `${bytes.toLocaleString('en-US')} B`

/** 仅在官网构建时检查首屏 JS 体积，超出预算即中止构建。 */
export function initialJsBudget(budget: SizeBudget): Plugin {
  let logger: Logger | undefined
  return {
    name: 'site-initial-js-budget',
    apply: (config, { command }) => command === 'build' && !config.build?.lib && !config.build?.ssr,
    // 等 Vite 写入预载依赖表后再计量，结果与产物文件一致。
    enforce: 'post',
    configResolved(config) { logger = config.logger },
    generateBundle: {
      order: 'post',
      handler(_, bundle: Rollup.OutputBundle) {
        const { files, raw, gzip } = measureInitialJs(bundle)
        if (!files.length) this.error('首屏 JS 预算检查失败：构建产物中没有入口 chunk')
        const summary = `首屏 JS（${files.length} 个文件）：原始 ${format(raw)} / ${format(budget.raw)}，gzip ${format(gzip)} / ${format(budget.gzip)}`
        if (raw > budget.raw || gzip > budget.gzip) {
          this.error(`${summary}，超出预算。计入文件：${files.join(', ')}`)
        }
        logger?.info(`\n${summary}`)
      },
    },
  }
}
