import assert from 'node:assert/strict'
import { readdir, readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
const entry = pkg.exports['.']
const catalog = pkg.exports['./catalog']
const style = pkg.exports['./style.css']

for (const path of [entry.import, entry.types, catalog.import, catalog.types, style, 'LICENSE', 'README.md']) {
  assert((await stat(new URL(path, root))).size > 0, `打包文件为空: ${path}`)
}
const dist = fileURLToPath(new URL('dist/', root))
const files = await readdir(dist, { recursive: true })
const modules = await Promise.all(files.filter(path => path.endsWith('.js')).map(path => readFile(`${dist}/${path}`, 'utf8')))
const code = modules.join('\n')
for (const framework of ['vue', 'ant-design-vue']) {
  assert(pkg.peerDependencies[framework], `${framework} 应由宿主项目提供`)
  assert(!pkg.dependencies[framework], `${framework} 不应被安装两次`)
  assert.match(code, new RegExp(`from\\s*['"]${framework}['"/]`), `请检查 ${framework} 的 external 配置`)
}

// 走 package.json 的 exports，而不是绕开公开契约直接读 dist/index.js。
const components = await import(pkg.name)
const { componentCatalog } = await import(`${pkg.name}/catalog`)
const names = componentCatalog.map(item => item.name)
assert.equal(new Set(componentCatalog.map(item => item.key)).size, names.length, '组件深链重复')
assert.deepEqual(Object.keys(components).sort(), names.toSorted(), '目录与包入口的组件不一致')
assert.equal(new Set(Object.values(components)).size, names.length, '同一组件不应以多个名称计数')
for (const name of names) {
  assert(components[name]?.setup || components[name]?.render, `无效的组件导出: ${name}`)
}
assert.doesNotMatch(await readFile(new URL(catalog.import, root), 'utf8'), /\bimport\b|\bfrom\s*['"]/, '目录不应加载组件或其他依赖')
const css = await readFile(new URL(style, root), 'utf8')
for (const selector of ['mist-root', 'mist-layer', 'mist-control', 'mist-pro-search', 'mist-glass-nav', 'mist-virtual-table-body', 'mist-virtual-tree']) {
  assert(css.includes(`.${selector}`), `缺少样式: ${selector}`)
}
console.log(`已核对 ${pkg.name}@${pkg.version}：${names.length} 个组件、独立目录、类型入口、样式与外部依赖。`)
