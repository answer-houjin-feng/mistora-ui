[简体中文](https://github.com/answer-houjin-feng/mistora-ui/blob/main/README.md) | **English**

# Mistora UI

Mistora UI is a component library for Vue 3 and Ant Design Vue that adds glass themes, ready-made admin components, and virtual scrolling. In an existing app, you can wrap a single section in `MistProvider` and swap in components as you need them. Your Ant Design Vue code keeps working the way it does today, and the rest of the page stays untouched.

Vue 3 · TypeScript · Ant Design Vue · TanStack Virtual · MIT

[npm package](https://www.npmjs.com/package/@mistora/ui) · [GitHub repository](https://github.com/answer-houjin-feng/mistora-ui) · [Mistora Admin](https://github.com/answer-houjin-feng/mistora-admin) · [Report an issue](https://github.com/answer-houjin-feng/mistora-ui/issues)

![Preview of the Mistora UI interface showing components with the glass theme](https://raw.githubusercontent.com/answer-houjin-feng/mistora-ui/main/docs/preview.jpg)

## Where to start

| If you want to | Use | Next step |
| --- | --- | --- |
| Add a glass theme or a few components to an existing Vue app | Mistora UI (this repository) | Install `@mistora/ui` by following the quick start below |
| Build a new Vue 3 admin app from scratch | [Mistora Admin](https://github.com/answer-houjin-feng/mistora-admin/blob/main/README.en.md) | Generate a project from one of its two starter templates |
| See it in action first | The docs site in this repository | Run the site locally and compare plain Ant Design Vue with Mistora on a sample orders panel |

Mistora Admin is a separate admin project that installs `@mistora/ui` from npm and comes with routing, permissions, and local demo data. Its scaffolding script can generate either the full admin app or a standalone order management app. See the [Mistora Admin README](https://github.com/answer-houjin-feng/mistora-admin/blob/main/README.en.md) for the commands. You can clone and run either repository on its own.

## Quick start

### 1. Install

The current release is `@mistora/ui@0.2.4`. It requires Vue `^3.5.0` and Ant Design Vue `^4.2.6`. If your project already has both, install just the library.

```sh
npm install @mistora/ui@0.2.4
```

In a new project, you can install everything at once.

```sh
npm install @mistora/ui@0.2.4 vue@^3.5.0 ant-design-vue@^4.2.6
```

### 2. Import the styles

Import the stylesheet once in your app entry, such as `main.ts`. The CSS ships precompiled, so your project doesn't need Sass.

```ts
import '@mistora/ui/style.css'
```

### 3. Try an example

Paste this into `App.vue` or any page component. Every component is a named import. The `Mist` aliases below just make it easier to tell the Mistora components apart from the plain Ant Design Vue ones.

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
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'done' },
]
</script>

<template>
  <a-button>Plain button outside the provider</a-button>

  <MistProvider :mode="dark ? 'dark' : 'light'" accent="#315fd9" :blur="22" :opacity="0.68" class="stage">
    <GlassCard class="panel">
      <a-input v-model:value="keyword" aria-label="Search orders" placeholder="Search orders" />
      <MistSelect v-model:value="status" :options="options" aria-label="Order status" style="width: 140px" />
      <MistButton @click="dark = !dark">Toggle theme</MistButton>
      <MistButton type="primary" @click="saved = true">Save</MistButton>
    </GlassCard>
    <Message v-model:open="saved" type="success" content="Saved" />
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

Click **Toggle theme** and only the content inside `MistProvider` switches to dark mode. The plain `a-input` picks up the new colors, and the `MistSelect` dropdown and the `Message` toast get the dark glass styling too.

## Adopt it gradually

You can migrate an existing app one page or one section at a time.

1. Wrap the section you want to migrate in `MistProvider`. Keep using your existing `a-button`, `a-input`, and other Ant Design Vue tags inside it.
2. Replace controls that open popups with their `@mistora/ui` counterparts. For example, swap `a-select` for `Select` so the dropdown gets the glass styling.
3. Replace static calls like `message.success()` with the controlled `Message` or `Notification` components.
4. Bring in components such as `ProTable`, `ProSearch`, and `VirtualTable` where they help.
5. After migrating each section, check popups, dark mode, and text readability before moving on.

### What a local theme affects

`MistProvider` uses Ant Design Vue's `ConfigProvider` internally and renders a `div` that holds scoped CSS variables. Its theme applies only to the component tree inside it.

| Where | What happens |
| --- | --- |
| Mistora components inside the provider | Use that provider's mode, accent color, and glass settings |
| Plain Ant Design Vue components inside the provider | Inherit theme tokens such as mode and accent color. Some buttons, inputs, and tables also get glass surface styles |
| Popups from wrappers, `Message`, and `Notification` inside the provider | Keep their provider's mode and glass setting even when mounted on `body` |
| Popups from plain components inside the provider | Inherit `ConfigProvider` theme tokens when mounted on `body`, without the glass popup styling |
| Static calls such as `message.success()` and `Modal.confirm()` | Don't inherit the local theme |
| The page outside the provider and `document.body` | Stay unchanged |

- You can place several `MistProvider` instances side by side or nest them on the same page. Each component follows its nearest provider, and popups from different providers stay independent. A nested provider starts from its own defaults, so pass down any settings you want to keep.
- `MistProvider` has no background of its own, and `GlassCard` has no built-in padding. Set both yourself, as in the example. A colored background makes the glass effect easier to see.
- Mistora components used outside any `MistProvider` fall back to the default light styling.

| Prop | Default | Description |
| --- | --- | --- |
| `mode` | `'light'` | `'light'` or `'dark'` |
| `accent` | `'#385ce8'` | Accent color |
| `glass` | `true` | Set to `false` for opaque surfaces |
| `blur` | `20` | Backdrop blur radius in px, from 0 to 100 |
| `opacity` | `0.72` in light mode, `0.78` in dark mode | Opacity of glass surfaces, from 0 to 1 |

### How the wrappers work

Of the 50 components, 29 share their names with Ant Design Vue components. Each one is a thin wrapper around the original.

- **Props and events.** A wrapper reuses the original prop definitions and forwards the props, events, slots, and `v-model` bindings you actually pass. Anything you leave out keeps the original default.
- **Styling.** The wrapper renders the original component directly and adds classes such as `mist-control` and `mist-button`.
- **Popups.** `Select`, `Cascader`, `DatePicker`, `RangePicker`, `TimePicker`, `Tabs`, `Tooltip`, `Popover`, `Popconfirm`, `Modal`, and `Drawer` merge theme classes into the matching popup class prop. Classes you pass yourself, such as through `popupClassName`, are kept.
- **Component instances.** To reach the underlying instance, use `.native` on the wrapper's template ref.
- **Subcomponents and static methods.** Wrappers don't carry members like `Tabs.TabPane`, `Input.TextArea`, or `Modal.confirm`. Import those from `ant-design-vue`, for example `import { TabPane } from 'ant-design-vue'`.

## Try it locally

You'll need Node.js 24 and pnpm 10. Clone the repository and start the docs site.

```sh
git clone https://github.com/answer-houjin-feng/mistora-ui.git
cd mistora-ui
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

| URL | What you'll find |
| --- | --- |
| `http://localhost:5174/` | A sample orders panel on the home page that switches between plain Ant Design Vue and Mistora |
| `http://localhost:5174/#playground` | A playground for tuning theme settings and comparing Mistora with plain Ant Design Vue |
| `http://localhost:5174/#components` | A searchable, filterable catalog of all 50 components |
| `http://localhost:5174/#start` | The quick start guide |
| `http://localhost:5174/#table` | An example deep link that opens the demo, code, and API reference for `VirtualTable` |

Existing component deep links still work. Each one is `#` followed by the component's `key`, such as `#provider` or `#proTable`. The docs site runs straight from the source in this repository and doesn't depend on Mistora Admin. Its interface is in Chinese, and you can search the catalog by component name.

![Animated walkthrough of the local Mistora UI docs site](https://raw.githubusercontent.com/answer-houjin-feng/mistora-ui/main/docs/demo.webp)

*A short walkthrough recorded from the actual local docs site.*

## Components

Version `0.2.4` includes 50 components.

| Category | Components |
| --- | --- |
| Foundation | `MistProvider`, `GlassCard`, `Button`, `Tag`, `Badge`, `Avatar` |
| Form controls | `Input`, `InputNumber`, `Select`, `Switch`, `Checkbox`, `RadioGroup`, `DatePicker`, `RangePicker`, `TimePicker`, `Slider`, `Cascader` |
| Data display | `Progress`, `Statistic`, `Empty`, `Skeleton` |
| Navigation | `Tabs`, `Pagination`, `Steps` |
| Feedback | `Alert`, `Tooltip`, `Popover`, `Popconfirm`, `Modal`, `Drawer`, `Spin`, `Message`, `Notification` |
| Admin building blocks | `ProTable`, `ProForm`, `ProSearch`, `ProDescriptions`, `ProUpload`, `PermissionButton`, `StatusTag`, `CopyText` |
| Glass interactions | `GlassNav`, `Spotlight`, `SortableGrid`, `NumberFlip` |
| Virtual scrolling | `VirtualList`, `VirtualTable`, `VirtualTree`, `VirtualSelect`, `VirtualMasonry` |

You'll find a runnable example for every component in [`demo/examples/`](https://github.com/answer-houjin-feng/mistora-ui/tree/main/demo/examples) and API notes in [`demo/api/`](https://github.com/answer-houjin-feng/mistora-ui/tree/main/demo/api).

A separate entry point exposes each component's name, category, description, and deep-link `key` without loading any component code. The `label`, `category`, and `description` fields are in Chinese.

```ts
import { componentCatalog } from '@mistora/ui/catalog'
```

### Virtual table

```vue
<script setup lang="ts">
import { VirtualTable } from '@mistora/ui'

const orders = Array.from({ length: 100_000 }, (_, i) => ({ id: i + 1, customer: `Customer ${i + 1}` }))
const columns = [{ title: 'Order ID', dataIndex: 'id', width: 210 }, { title: 'Customer', dataIndex: 'customer' }]
</script>

<template>
  <VirtualTable :data-source="orders" :columns="columns" row-key="id" :height="416" :row-height="48" aria-label="Orders" />
</template>
```

## Limitations

- `VirtualTable` is a standalone component, separate from the native `a-table`. There's no guarantee of support for merged cells, expandable tree rows, or variable row heights. Give each row a stable, unique key. For everyday tables that need richer interactions, reach for `ProTable` or the native table first.
- `ProUpload` only selects and validates files in the browser. It doesn't upload anything, so your app handles the upload.
- `PermissionButton` only reflects the permission result you pass in. It can't replace authorization on the server.
- Static Ant Design Vue calls don't inherit a local theme. Use the controlled `Message` and `Notification` components when feedback should match the theme.
- Some Mistora-specific components ship with Chinese default text. Many strings can be overridden through props like `submitText` or slots like `empty`. For form validation, supply your own entry in `rules` with an English `message` and leave out the `required` flag. A few strings are fixed, including the labels in `ProUpload` and the feedback text in `CopyText`. The 29 wrappers follow your Ant Design Vue locale.
- Installing the library leaves your copy of Ant Design Vue unchanged. An optional accessibility patch is described further down.

## Development and testing

Run these checks from the repository root.

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
```

Tests live in `tests/` and run on Vitest with happy-dom.

### Contributing

`src/index.ts` is the public entry for components and types, and `src/catalog.ts` holds the component list. When you add a component, include all of the following.

- An entry in `src/catalog.ts`
- A runnable example in `demo/examples/`
- API notes in `demo/api/`
- Contract tests in `tests/`

Keep host-specific routing, permissions, and API endpoints out of the library. After changing the theme, check light mode, dark mode, and the mode with glass turned off.

### Styles

Library styles start at `src/style.scss`. On the docs site, `demo/site/styles/index.scss` loads styles for the home page and site shell, and `demo/style.scss` loads styles for the component docs. Organize modules by feature with Sass `@use`, and put shared styles in `src/_mixins.scss`. Keep using runtime CSS variables for the theme, accent color, and glass effect. Examples that readers can copy from the docs site should have self-contained styles written in standard CSS only.

Sass is only needed for development and builds. The published package ships compiled CSS at `@mistora/ui/style.css`, so consumers don't have to set up Sass.

## Build and release

```sh
corepack pnpm build        # Build the library into dist/
corepack pnpm docs:build   # Build the docs site into docs-dist/, ready to deploy on its own
corepack pnpm docs:preview # Preview the docs build at http://localhost:4174
npm pack                   # Runs prepack, builds dist/, and creates the tarball
node scripts/verify-package.mjs
```

The package is ESM-only and includes type declarations and an explicit CSS entry. Vue and Ant Design Vue are peer dependencies supplied by the host app. The production package contains neither the docs site nor the admin app.

Before publishing, try the local tarball in a fresh project with `npm install /path/to/mistora-ui-0.2.4.tgz`. Then run `npm publish ./mistora-ui-0.2.4.tgz --dry-run` in this repository to review what will be published. CI only runs checks and never publishes automatically.

## Compatibility and the accessibility patch

This repository uses pnpm to apply an [accessibility patch](https://github.com/answer-houjin-feng/mistora-ui/blob/main/patches/ant-design-vue@4.2.6.patch) to Ant Design Vue 4.2.6. It fixes the expanded state and popup references of select dropdowns and gives the pagination page-size selector an accessible name. The patch is covered by [Ant Design Vue's MIT license](https://github.com/answer-houjin-feng/mistora-ui/blob/main/patches/ant-design-vue.LICENSE). When upgrading Ant Design Vue, retest the dropdowns before deciding whether to drop the patch.

Your app supplies Ant Design Vue, and installing Mistora UI doesn't modify it. If your pnpm project uses the same version, you can apply the patch yourself.

1. Copy the files from the package's `patches/` folder (at `node_modules/@mistora/ui/patches/`) into a `patches/` folder at your project root.
2. Register the patch under `pnpm.patchedDependencies` in your root `package.json`.

   ```json
   {
     "pnpm": {
       "patchedDependencies": {
         "ant-design-vue@4.2.6": "patches/ant-design-vue@4.2.6.patch"
       }
     }
   }
   ```

3. Run `pnpm install`.

## License

This project is released under the [MIT License](https://github.com/answer-houjin-feng/mistora-ui/blob/main/LICENSE). Third-party dependencies keep their own licenses.

When you deploy the docs site, keep `third-party-licenses.md` in the build output. It includes the MIT notice for [Ant Design Icons](https://github.com/ant-design/ant-design-icons/blob/master/LICENSE).
