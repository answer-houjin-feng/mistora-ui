import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

/** preserveModules 会为部分 SFC 生成未被引用的 *2.vue.js 门面，不进入发行包。 */
function dropUnreferencedFacades(): Plugin {
  return {
    name: 'drop-unreferenced-facades',
    generateBundle(_options, bundle) {
      const referenced = new Set<string>()
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue
        for (const imported of [...item.imports, ...item.dynamicImports]) referenced.add(imported)
      }
      for (const file of Object.keys(bundle)) {
        if (file.endsWith('2.vue.js') && !referenced.has(file)) delete bundle[file]
      }
    },
  }
}

export default defineConfig({
  publicDir: false,
  plugins: [vue(), dropUnreferencedFacades()],
  build: {
    cssCodeSplit: true,
    lib: {
      entry: { index: 'src/index.ts', catalog: 'src/catalog.ts', style: 'src/style.scss' },
      formats: ['es'],
      cssFileName: 'style',
    },
    rollupOptions: {
      // Subpath imports must share the host's framework and provider context too.
      external: [/^(vue|ant-design-vue|@tanstack\/vue-virtual)(\/|$)/],
      // 让消费端在首屏仅使用主题时，不必同时加载表格、表单和虚拟滚动引擎。
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
