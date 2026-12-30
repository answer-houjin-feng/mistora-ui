# Mistora UI

**让 Ant Design Vue 项目保留原有写法，按需使用玻璃主题、增强组件和虚拟滚动。**

Vue 3 · TypeScript · Ant Design Vue · TanStack Virtual · MIT

![Mistora UI 文档首页，可搜索 50 个玻璃主题组件](https://raw.githubusercontent.com/answer-houjin-feng/mistora-ui/main/docs/preview.jpg)

## 接入项目

在已有 Vue 3.5 和 Ant Design Vue 4.2.6 或兼容版本的项目中安装：

```sh
npm install @mistora/ui
```

新项目可以一起安装依赖：

```sh
npm install @mistora/ui vue@^3.5.0 ant-design-vue@^4.2.6
```

在应用入口导入一次 `@mistora/ui/style.css`。组件通过具名导入使用，无需替换已有的 Ant Design Vue 标签：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button as AButton, Input as AInput } from 'ant-design-vue'
import { MistProvider, GlassCard } from '@mistora/ui'
import '@mistora/ui/style.css'

const name = ref('')
const dark = ref(false)
</script>

<template>
  <MistProvider :mode="dark ? 'dark' : 'light'" accent="#315fd9" :blur="22" :opacity="0.68">
    <GlassCard style="padding: 24px">
      <a-input v-model:value="name" aria-label="搜索订单" placeholder="搜索订单" />
      <a-button type="primary" @click="dark = !dark">切换主题</a-button>
    </GlassCard>
  </MistProvider>
</template>
```

### 组件

`0.2.3` 提供 50 个组件。名称、分类和简介可以从独立入口读取，不会因此加载组件实现：

```ts
import { componentCatalog } from '@mistora/ui/catalog'
```

| 分类 | 组件 |
| --- | --- |
| 基础组件 | `MistProvider`、`GlassCard`、`Button`、`Tag`、`Badge`、`Avatar` |
| 表单录入 | `Input`、`InputNumber`、`Select`、`Switch`、`Checkbox`、`RadioGroup`、`DatePicker`、`RangePicker`、`TimePicker`、`Slider`、`Cascader` |
| 数据展示 | `Progress`、`Statistic`、`Empty`、`Skeleton` |
| 导航组件 | `Tabs`、`Pagination`、`Steps` |
| 反馈组件 | `Alert`、`Tooltip`、`Popover`、`Popconfirm`、`Modal`、`Drawer`、`Spin`、`Message`、`Notification` |
| 业务组件 | `ProTable`、`ProForm`、`ProSearch`、`ProDescriptions`、`ProUpload`、`PermissionButton`、`StatusTag`、`CopyText` |
| 玻璃交互 | `GlassNav`、`Spotlight`、`SortableGrid`、`NumberFlip` |
| 虚拟滚动 | `VirtualList`、`VirtualTable`、`VirtualTree`、`VirtualSelect`、`VirtualMasonry` |

其中 29 个与 Ant Design Vue 同名。包装层按原组件的属性定义接收，并把实际传入的属性、事件、插槽和 `v-model` 交给内部组件；没传的属性仍用原组件的默认值。它们使用当前 `MistProvider` 的主题。弹层挂在页面外时也会带上该主题，不修改 `document.body`。Ant Design Vue 的静态调用（例如 `message.success()`）不会自动继承局部主题；需要跟随主题的提示请使用受控的 `Message` 与 `Notification`。

`ProUpload` 只在浏览器内选择和校验文件，不会自动上传。`PermissionButton` 只反映调用方传入的授权结果，不能代替服务端鉴权。

```vue
<script setup lang="ts">
import { VirtualTable } from '@mistora/ui'
import '@mistora/ui/style.css'

const orders = Array.from({ length: 100_000 }, (_, i) => ({ id: i + 1, customer: `客户 ${i + 1}` }))
const columns = [{ title: '订单号', dataIndex: 'id', width: 210 }, { title: '客户', dataIndex: 'customer' }]
</script>

<template>
  <VirtualTable :data-source="orders" :columns="columns" row-key="id" :height="416" :row-height="48" />
</template>
```

虚拟表格与原生 `a-table` 分开提供，不承诺兼容合并单元格、树形展开或可变行高。请使用稳定且唯一的行键。普通表格需要复杂交互时优先选择 `ProTable` 或原生组件。

主题基于 Ant Design Vue `ConfigProvider` 和局部 CSS 变量。同一页面可以嵌套多个 `MistProvider`，各自的弹层互不影响。既有页面可以逐个容器迁移；迁移后请检查弹层、深色模式和可读性。

## 本地体验

使用 Node.js 24 和 pnpm 10，在 [Mistora UI 仓库](https://github.com/answer-houjin-feng/mistora-ui) 根目录运行：

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

打开 `http://localhost:5174` 体验组件。文档站直接使用本仓库源码，不依赖管理端。

## 构建与开源发布

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm docs:build   # docs-dist/，可独立部署
npm pack                   # 触发 prepack，构建 dist/ 并生成发行包
node scripts/verify-package.mjs
```

包格式为 ESM，包含类型声明和显式 CSS 入口。Vue 与 Ant Design Vue 是 peer dependencies，由宿主应用提供。生产包不包含文档站或管理端。

发布前可在新项目中运行 `npm install /path/to/mistora-ui-0.2.3.tgz` 测试本地包，再在仓库中运行 `npm publish ./mistora-ui-0.2.3.tgz --dry-run` 检查发布清单。仓库 CI 仅验证，不会自动公开发布。

## 参与开发

组件和类型的公共入口是 `src/index.ts`，清单是 `src/catalog.ts`。新增组件时请同时补目录项、`demo/examples/` 可运行示例、`demo/api/` 接口说明和 `tests/` 契约测试。不要把宿主的路由、权限或接口地址引入组件库。调整主题后请核对浅色、深色及关闭玻璃三种状态。

### 样式开发

组件库入口为 `src/style.scss`，文档站入口为 `demo/style.scss`。按功能用 Sass 的 `@use` 组织模块，通用样式写在 `src/_mixins.scss`。主题、强调色和玻璃效果继续使用运行时 CSS 变量。文档站提供复制的示例应保持样式自包含，只使用标准 CSS 语法。

Sass 仅用于开发和构建。发布包仍提供编译好的 `@mistora/ui/style.css`，使用者无需额外配置 Sass。

## 依赖兼容与许可

本仓库用 pnpm 对 Ant Design Vue 4.2.6 应用[无障碍补丁](https://github.com/answer-houjin-feng/mistora-ui/blob/main/patches/ant-design-vue@4.2.6.patch)，修正下拉框的展开状态、弹层引用和分页选择器的名称。补丁遵循 [Ant Design Vue 的 MIT 许可](https://github.com/answer-houjin-feng/mistora-ui/blob/main/patches/ant-design-vue.LICENSE)。升级 Ant Design Vue 时请复测下拉框，再决定是否移除补丁。

Ant Design Vue 由宿主项目提供，安装组件库不会自动修改它。使用同一版本的 pnpm 项目可将发行包中 `patches/` 下的文件复制到项目根目录的 `patches/`，在根 `package.json` 的 `pnpm.patchedDependencies` 中将 `ant-design-vue@4.2.6` 指向 `patches/ant-design-vue@4.2.6.patch`，再运行 `pnpm install`。

部署文档站时请保留构建目录下的 `third-party-licenses.md`，其中包含 [Ant Design Icons](https://github.com/ant-design/ant-design-icons/blob/master/LICENSE) 的 MIT 声明。

## License

本项目代码按 [MIT](https://github.com/answer-houjin-feng/mistora-ui/blob/main/LICENSE) 许可。第三方依赖遵循各自的许可证。
