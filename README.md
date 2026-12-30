**简体中文** | [English](https://github.com/answer-houjin-feng/mistora-ui/blob/main/README.en.md)

# Mistora UI

Mistora UI 是基于 Vue 3 和 Ant Design Vue 的组件库，提供玻璃主题、业务组件和虚拟滚动组件。你可以在现有项目里先用 `MistProvider` 包住一个区域，再按需换用组件，原有的 Ant Design Vue 写法和页面其余部分都保持不变。

Vue 3 · TypeScript · Ant Design Vue · TanStack Virtual · MIT

[npm 包](https://www.npmjs.com/package/@mistora/ui) · [GitHub 仓库](https://github.com/answer-houjin-feng/mistora-ui) · [Mistora Admin 管理端](https://github.com/answer-houjin-feng/mistora-admin) · [问题反馈](https://github.com/answer-houjin-feng/mistora-ui/issues)

![Mistora UI 界面预览，展示玻璃主题下的组件](https://raw.githubusercontent.com/answer-houjin-feng/mistora-ui/main/docs/preview.jpg)

## 选择起点

| 你的目标 | 使用 | 下一步 |
| --- | --- | --- |
| 给已有的 Vue 项目加上玻璃主题或个别组件 | Mistora UI（本仓库） | 按下方「快速开始」安装 `@mistora/ui` |
| 从零搭建一个 Vue 3 管理后台 | [Mistora Admin](https://github.com/answer-houjin-feng/mistora-admin) | 从两个业务脚手架模板中选一个生成项目 |
| 先看看实际效果 | 本仓库的文档站 | 按「本地体验」启动，在订单示例中对比原生 Ant Design Vue 和 Mistora |

Mistora Admin 是独立维护的管理端项目，通过 npm 使用 `@mistora/ui`，自带路由、权限和本地演示数据。它的脚手架提供完整管理端和独立订单管理两个模板，生成命令见该仓库的 README。两个仓库可以各自单独克隆和运行。

## 快速开始

### 1. 安装

当前版本为 `@mistora/ui@0.2.4`，需要 Vue `^3.5.0` 和 Ant Design Vue `^4.2.6`。项目里已经装好这两个依赖时，只安装组件库。

```sh
npm install @mistora/ui@0.2.4
```

新项目可以一起安装。

```sh
npm install @mistora/ui@0.2.4 vue@^3.5.0 ant-design-vue@^4.2.6
```

### 2. 引入样式

在应用入口（例如 `main.ts`）导入一次样式。样式已经编译好，宿主项目不需要配置 Sass。

```ts
import '@mistora/ui/style.css'
```

### 3. 运行示例

把下面的代码放进 `App.vue` 或任意页面组件。组件都通过具名导入使用。这里给 Mistora 的同名组件加了 `Mist` 前缀，方便和原生组件区分。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button as AButton, Input as AInput } from 'ant-design-vue'
import { GlassCard, Message, MistProvider, Button as MistButton, Select as MistSelect } from '@mistora/ui'

const dark = ref(false)
const saved = ref(false)
const keyword = ref('')
const status = ref('pending')
const options = [
  { label: '待处理', value: 'pending' },
  { label: '已完成', value: 'done' },
]
</script>

<template>
  <a-button>容器外的原生按钮</a-button>

  <MistProvider :mode="dark ? 'dark' : 'light'" accent="#315fd9" :blur="22" :opacity="0.68" class="stage">
    <GlassCard class="panel">
      <a-input v-model:value="keyword" aria-label="搜索订单" placeholder="搜索订单" />
      <MistSelect v-model:value="status" :options="options" aria-label="订单状态" style="width: 120px" />
      <MistButton @click="dark = !dark">切换主题</MistButton>
      <MistButton type="primary" @click="saved = true">保存</MistButton>
    </GlassCard>
    <Message v-model:open="saved" type="success" content="已保存" />
  </MistProvider>
</template>

<style scoped>
.stage {
  margin-top: 16px;
  padding: 24px;
  background: linear-gradient(135deg, #a9b8ff, #ffd9c2);
}

.stage[data-theme='dark'] {
  background: linear-gradient(135deg, #1f4a8a, #5a4a8a);
}

.panel {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 24px;
}
</style>
```

点击「切换主题」后，只有 `MistProvider` 里的内容进入深色模式。原生的 `a-input` 跟着变色，`MistSelect` 的下拉菜单和 `Message` 提示也会带上深色玻璃样式。

## 渐进接入

已有项目可以一次只迁移一个页面或一块区域。

1. 用 `MistProvider` 包住要迁移的区域，里面的 `a-button`、`a-input` 等原生标签继续使用。
2. 把带弹层的控件换成 `@mistora/ui` 的同名组件，例如把 `a-select` 换成 `Select`，让下拉菜单也用上玻璃样式。
3. 把 `message.success()` 这类静态调用换成受控的 `Message` 或 `Notification`。
4. 按需加入 `ProTable`、`ProSearch`、`VirtualTable` 等组件。
5. 每迁移一块区域，都检查一遍弹层、深色模式和文字可读性，再继续扩大范围。

### 局部主题的影响范围

`MistProvider` 内部使用 Ant Design Vue 的 `ConfigProvider`，并渲染一个带局部 CSS 变量的 `div`。主题只作用于这个容器的组件子树。

| 位置 | 效果 |
| --- | --- |
| 容器内的 Mistora 组件 | 使用当前容器的明暗模式、强调色和玻璃参数 |
| 容器内的原生 Ant Design Vue 组件 | 继承明暗模式、强调色等主题变量，部分按钮、输入框和表格还会用上玻璃表面样式 |
| 容器内同名组件、`Message` 和 `Notification` 的弹层 | 弹层挂到 `body` 上时，仍带有所属容器的明暗模式和玻璃开关 |
| 容器内原生组件的弹层 | 挂到 `body` 上时继承 `ConfigProvider` 的主题变量，没有玻璃弹层样式 |
| `message.success()`、`Modal.confirm()` 等静态调用 | 不继承局部主题 |
| 容器外的页面和 `document.body` | 保持原样 |

- 同一页面可以并列或嵌套多个 `MistProvider`，组件跟随最近的一个，各自的弹层互不影响。嵌套的容器有自己的默认值，需要沿用外层配置时请显式传入。
- `MistProvider` 本身没有背景色，`GlassCard` 本身没有内边距。请像示例那样自行设置背景和留白，有颜色的背景能让玻璃效果更明显。
- 放在 `MistProvider` 之外的 Mistora 组件会回退到默认的浅色样式。

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `mode` | `'light'` | `'light'` 或 `'dark'` |
| `accent` | `'#385ce8'` | 强调色 |
| `glass` | `true` | 设为 `false` 时使用不透明背景 |
| `blur` | `20` | 背景模糊半径，单位 px，范围 0 到 100 |
| `opacity` | 浅色 `0.72`，深色 `0.78` | 玻璃背景的不透明度，范围 0 到 1 |

### 同名组件（wrapper）

50 个组件中有 29 个与 Ant Design Vue 同名，每个都是包在原组件外面的一层 wrapper。

- **属性与事件。** wrapper 沿用原组件的属性定义，把你实际传入的属性、事件、插槽和 `v-model` 交给内部组件。没传的属性继续使用原组件的默认值。
- **样式类。** wrapper 直接渲染原组件，并给它追加 `mist-control` 和 `mist-button` 这类样式类。
- **弹层。** `Select`、`Cascader`、`DatePicker`、`RangePicker`、`TimePicker`、`Tabs`、`Tooltip`、`Popover`、`Popconfirm`、`Modal` 和 `Drawer` 会把主题类合并进对应的弹层类名属性，你传入的 `popupClassName` 等类名会保留。
- **组件实例。** 需要访问原组件实例时，读取 wrapper 模板引用上的 `.native`。
- **子组件与静态方法。** wrapper 不附带 `Tabs.TabPane`、`Input.TextArea`、`Modal.confirm` 这类成员。需要时从 `ant-design-vue` 导入，例如 `import { TabPane } from 'ant-design-vue'`。

## 本地体验

准备 Node.js 24 和 pnpm 10，克隆仓库并启动文档站。

```sh
git clone https://github.com/answer-houjin-feng/mistora-ui.git
cd mistora-ui
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

| 地址 | 内容 |
| --- | --- |
| `http://localhost:5174/` | 首页的订单示例，可在原生 Ant Design Vue 和 Mistora 之间切换 |
| `http://localhost:5174/#playground` | 调整主题参数，对照原生 Ant Design Vue 与 Mistora 的效果 |
| `http://localhost:5174/#components` | 50 个组件的目录，可搜索和筛选 |
| `http://localhost:5174/#start` | 快速开始 |
| `http://localhost:5174/#table` | 组件深链示例，打开 `VirtualTable` 的示例、代码和接口说明 |

原有的组件深链继续可用，格式为 `#` 加组件的 `key`，例如 `#provider` 和 `#proTable`。文档站直接使用本仓库源码，不依赖管理端。

![Mistora UI 本地文档站的操作演示动图](https://raw.githubusercontent.com/answer-houjin-feng/mistora-ui/main/docs/demo.webp)

*上图是在本地文档站实际界面中录制的操作演示。*

## 组件

`0.2.4` 提供 50 个组件。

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

每个组件的可运行示例在 [`demo/examples/`](https://github.com/answer-houjin-feng/mistora-ui/tree/main/demo/examples)，接口说明在 [`demo/api/`](https://github.com/answer-houjin-feng/mistora-ui/tree/main/demo/api)。

组件的名称、分类、简介和深链 `key` 可以从独立入口读取，这个入口不会加载组件实现。

```ts
import { componentCatalog } from '@mistora/ui/catalog'
```

### 虚拟表格

```vue
<script setup lang="ts">
import { VirtualTable } from '@mistora/ui'

const orders = Array.from({ length: 100_000 }, (_, i) => ({ id: i + 1, customer: `客户 ${i + 1}` }))
const columns = [{ title: '订单号', dataIndex: 'id', width: 210 }, { title: '客户', dataIndex: 'customer' }]
</script>

<template>
  <VirtualTable :data-source="orders" :columns="columns" row-key="id" :height="416" :row-height="48" />
</template>
```

## 使用限制

- `VirtualTable` 是独立于原生 `a-table` 的组件，不承诺兼容合并单元格、树形展开或可变行高。请使用稳定且唯一的行键。需要复杂交互的普通表格，优先选择 `ProTable` 或原生组件。
- `ProUpload` 只在浏览器内选择和校验文件，不会自动上传。上传逻辑由你的应用实现。
- `PermissionButton` 只反映调用方传入的授权结果，不能代替服务端鉴权。
- Ant Design Vue 的静态调用不会自动继承局部主题。需要跟随主题的提示，请使用受控的 `Message` 与 `Notification`。
- 部分 Mistora 自有组件的默认文案是中文。其中一些可以通过 `submitText` 等属性或 `empty` 等插槽替换，`ProUpload`、`CopyText` 等组件里还有固定的中文文案。
- 安装组件库不会修改宿主项目里的 Ant Design Vue。可选的无障碍补丁见下文「依赖兼容与补丁」。

## 开发与测试

在仓库根目录运行以下检查。

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
```

测试基于 Vitest 和 happy-dom，位于 `tests/`。

### 参与开发

组件和类型的公共入口是 `src/index.ts`，组件清单是 `src/catalog.ts`。新增组件时请同时补上以下内容。

- `src/catalog.ts` 中的目录项
- `demo/examples/` 中的可运行示例
- `demo/api/` 中的接口说明
- `tests/` 中的契约测试

不要把宿主的路由、权限或接口地址引入组件库。调整主题后，请核对浅色、深色及关闭玻璃三种状态。

### 样式开发

组件库样式入口为 `src/style.scss`。文档站首页和整体框架的样式从 `demo/site/styles/index.scss` 引入，组件文档页的样式从 `demo/style.scss` 引入。按功能用 Sass 的 `@use` 组织模块，通用样式写在 `src/_mixins.scss`。主题、强调色和玻璃效果继续使用运行时 CSS 变量。文档站提供复制的示例应保持样式自包含，只使用标准 CSS 语法。

Sass 仅用于开发和构建。发布包提供编译好的 `@mistora/ui/style.css`，使用者无需额外配置 Sass。

## 构建与发布

```sh
corepack pnpm build        # 构建组件库到 dist/
corepack pnpm docs:build   # 构建文档站到 docs-dist/，可独立部署
corepack pnpm docs:preview # 在 http://localhost:4174 预览文档站构建结果
npm pack                   # 触发 prepack，构建 dist/ 并生成发行包
node scripts/verify-package.mjs
```

包格式为 ESM，包含类型声明和显式 CSS 入口。Vue 与 Ant Design Vue 是 peer dependencies，由宿主应用提供。生产包不包含文档站或管理端。

发布前可在新项目中运行 `npm install /path/to/mistora-ui-0.2.4.tgz` 测试本地包，再在仓库中运行 `npm publish ./mistora-ui-0.2.4.tgz --dry-run` 检查发布清单。仓库 CI 仅做验证，不会自动公开发布。

## 依赖兼容与补丁

本仓库用 pnpm 对 Ant Design Vue 4.2.6 应用[无障碍补丁](https://github.com/answer-houjin-feng/mistora-ui/blob/main/patches/ant-design-vue@4.2.6.patch)，修正下拉框的展开状态、弹层引用和分页选择器的名称。补丁遵循 [Ant Design Vue 的 MIT 许可](https://github.com/answer-houjin-feng/mistora-ui/blob/main/patches/ant-design-vue.LICENSE)。升级 Ant Design Vue 时请复测下拉框，再决定是否移除补丁。

Ant Design Vue 由宿主项目提供，安装组件库不会自动修改它。使用同一版本的 pnpm 项目可以按下面的步骤应用补丁。

1. 将发行包中 `patches/` 下的文件（位于 `node_modules/@mistora/ui/patches/`）复制到项目根目录的 `patches/`。
2. 在根 `package.json` 的 `pnpm.patchedDependencies` 中登记补丁。

   ```json
   {
     "pnpm": {
       "patchedDependencies": {
         "ant-design-vue@4.2.6": "patches/ant-design-vue@4.2.6.patch"
       }
     }
   }
   ```

3. 运行 `pnpm install`。

## 许可证

本项目代码采用 [MIT](https://github.com/answer-houjin-feng/mistora-ui/blob/main/LICENSE) 许可。第三方依赖遵循各自的许可证。

部署文档站时请保留构建目录下的 `third-party-licenses.md`，其中包含 [Ant Design Icons](https://github.com/ant-design/ant-design-icons/blob/master/LICENSE) 的 MIT 声明。
