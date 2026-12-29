/**
 * 文档和业务端共用的纯数据入口。key 是示例深链，已有 key 不跟随名称和分类调整。
 * 单独从 @mistora/ui/catalog 引入时，不加载 Vue、Ant 或组件实现。
 */
export const componentCatalog = [
  { key: 'provider', name: 'MistProvider', label: '主题容器', category: '基础组件', kind: 'mistora', description: '统一配置主题色、明暗模式、玻璃透明度与模糊半径。' },
  { key: 'card', name: 'GlassCard', label: '玻璃卡片', category: '基础组件', kind: 'mistora', description: '带柔和高光和模糊背景的容器，由内容自行决定留白。' },
  { key: 'button', name: 'Button', label: '按钮', category: '基础组件', kind: 'ant', description: '区分主要、次要和危险操作，异步提交时显示加载状态。' },
  { key: 'tag', name: 'Tag', label: '标签', category: '基础组件', kind: 'ant', description: '标注属性或分类，支持彩色标签与关闭操作。' },
  { key: 'badge', name: 'Badge', label: '徽标', category: '基础组件', kind: 'ant', description: '在图标或头像旁显示未读数、溢出计数或圆点。' },
  { key: 'avatar', name: 'Avatar', label: '头像', category: '基础组件', kind: 'ant', description: '用图片、图标或姓名缩写标识成员。' },

  { key: 'input', name: 'Input', label: '输入框', category: '表单录入', kind: 'ant', description: '录入单行文本，支持清空、计数、前后缀和回车事件。' },
  { key: 'inputNumber', name: 'InputNumber', label: '数字输入', category: '表单录入', kind: 'ant', description: '按步长调节数值，用上下限和精度约束输入。' },
  { key: 'select', name: 'Select', label: '选择器', category: '表单录入', kind: 'ant', description: '从选项中单选或多选，支持搜索与自定义选项。' },
  { key: 'switch', name: 'Switch', label: '开关', category: '表单录入', kind: 'ant', description: '切换立即生效的二元设置，支持加载中与禁用。' },
  { key: 'checkbox', name: 'Checkbox', label: '复选框', category: '表单录入', kind: 'ant', description: '勾选独立选项，支持选中、未选中和部分选中。' },
  { key: 'radioGroup', name: 'RadioGroup', label: '单选组', category: '表单录入', kind: 'ant', description: '让用户在一组互斥选项中做出选择。' },
  { key: 'datePicker', name: 'DatePicker', label: '日期选择', category: '表单录入', kind: 'ant', description: '从日历选择日期，可分别指定输入框与绑定值的格式。' },
  { key: 'rangePicker', name: 'RangePicker', label: '日期区间', category: '表单录入', kind: 'ant', description: '选择起止日期，适用于报表和查询条件。' },
  { key: 'timePicker', name: 'TimePicker', label: '时间选择', category: '表单录入', kind: 'ant', description: '设置时、分、秒和可选的时间步长。' },
  { key: 'slider', name: 'Slider', label: '滑动输入', category: '表单录入', kind: 'ant', description: '拖动滑块或使用方向键连续调整数值。' },
  { key: 'cascader', name: 'Cascader', label: '级联选择', category: '表单录入', kind: 'ant', description: '沿层级路径选择地区、部门或商品分类。' },

  { key: 'progress', name: 'Progress', label: '进度条', category: '数据展示', kind: 'ant', description: '以进度条、圆环或仪表盘展示完成比例。' },
  { key: 'statistic', name: 'Statistic', label: '统计数值', category: '数据展示', kind: 'ant', description: '突出一项关键指标，可配置精度和前后缀。' },
  { key: 'empty', name: 'Empty', label: '空状态', category: '数据展示', kind: 'ant', description: '当列表没有结果时，提供清晰的说明和下一步操作。' },
  { key: 'skeleton', name: 'Skeleton', label: '骨架屏', category: '数据展示', kind: 'ant', description: '在数据返回前保留内容结构，减少布局跳动。' },

  { key: 'tabs', name: 'Tabs', label: '标签页', category: '导航组件', kind: 'ant', description: '在同一空间切换平级内容，保留各面板的状态。' },
  { key: 'pagination', name: 'Pagination', label: '分页', category: '导航组件', kind: 'ant', description: '切换当前页、每页条数，或快速跳到指定页。' },
  { key: 'steps', name: 'Steps', label: '步骤条', category: '导航组件', kind: 'ant', description: '展示任务顺序、当前步骤和进行状态。' },

  { key: 'alert', name: 'Alert', label: '警告提示', category: '反馈组件', kind: 'ant', description: '在页面内解释当前状态、注意事项或可恢复的错误。' },
  { key: 'tooltip', name: 'Tooltip', label: '文字提示', category: '反馈组件', kind: 'ant', description: '在悬停或聚焦时补充按钮和字段的含义。' },
  { key: 'popover', name: 'Popover', label: '气泡卡片', category: '反馈组件', kind: 'ant', description: '通过浮层呈现详细说明或轻量操作。' },
  { key: 'popconfirm', name: 'Popconfirm', label: '气泡确认', category: '反馈组件', kind: 'ant', description: '在操作入口就地请求确认，无需打开完整弹窗。' },
  { key: 'modal', name: 'Modal', label: '对话框', category: '反馈组件', kind: 'ant', description: '将确认流程或小型表单放在独立对话框中。' },
  { key: 'drawer', name: 'Drawer', label: '抽屉', category: '反馈组件', kind: 'ant', description: '从页面边缘展开详情或编辑区，保留当前页面上下文。' },
  { key: 'spin', name: 'Spin', label: '加载中', category: '反馈组件', kind: 'ant', description: '对正在请求数据的局部区域显示等待提示。' },
  { key: 'message', name: 'Message', label: '轻提示', category: '反馈组件', kind: 'mistora', description: '通过双向绑定控制短消息，自动关闭后同步更新状态。' },
  { key: 'notification', name: 'Notification', label: '通知提醒', category: '反馈组件', kind: 'mistora', description: '在指定角落展示标题、描述与操作，支持手动关闭。' },

  { key: 'proTable', name: 'ProTable', label: '增强表格', category: '业务组件', kind: 'mistora', description: '在原生表格上添加标题和工具栏，保留列配置与作用域插槽。' },
  { key: 'form', name: 'ProForm', label: '配置化表单', category: '业务组件', kind: 'mistora', description: '用字段配置生成可校验、提交和重置的管理表单。' },
  { key: 'proSearch', name: 'ProSearch', label: '查询表单', category: '业务组件', kind: 'mistora', description: '组合常用筛选条件，折叠次要字段，统一查询与重置操作。' },
  { key: 'proDescriptions', name: 'ProDescriptions', label: '详情描述', category: '业务组件', kind: 'mistora', description: '按字段配置呈现记录详情，支持自定义内容与空值占位。' },
  { key: 'proUpload', name: 'ProUpload', label: '文件选择', category: '业务组件', kind: 'mistora', description: '本地选择或拖入文件，校验格式、数量与大小，不自动上传。' },
  { key: 'permissionButton', name: 'PermissionButton', label: '权限按钮', category: '业务组件', kind: 'mistora', description: '根据业务传入的授权结果隐藏或禁用操作，不替代服务端权限校验。' },
  { key: 'statusTag', name: 'StatusTag', label: '状态标记', category: '业务组件', kind: 'mistora', description: '把业务状态映射为语义化颜色和文字。' },
  { key: 'copyText', name: 'CopyText', label: '文本复制', category: '业务组件', kind: 'mistora', description: '复制订单号等文本，明确反馈复制成功或剪贴板不可用。' },

  { key: 'glassNav', name: 'GlassNav', label: '玻璃导航', category: '玻璃交互', kind: 'mistora', description: '在一排玻璃导航项间切换，支持键盘选择。' },
  { key: 'spotlight', name: 'Spotlight', label: '命令面板', category: '玻璃交互', kind: 'mistora', description: '输入关键词过滤命令，用方向键选择并按回车执行。' },
  { key: 'sortableGrid', name: 'SortableGrid', label: '可排序工作台', category: '玻璃交互', kind: 'mistora', description: '调整工作台卡片的排列顺序，由业务端接收新的排列。' },
  { key: 'numberFlip', name: 'NumberFlip', label: '数字翻牌', category: '玻璃交互', kind: 'mistora', description: '以逐位动画展示指标变化，尊重系统的减少动态效果设置。' },

  { key: 'list', name: 'VirtualList', label: '虚拟列表', category: '虚拟滚动', kind: 'mistora', description: '用固定行高展示长列表，只渲染可见区域和缓冲行。' },
  { key: 'table', name: 'VirtualTable', label: '虚拟表格', category: '虚拟滚动', kind: 'mistora', description: '固定表头，表体独立滚动，横向移动时同步对齐各列。' },
  { key: 'virtualTree', name: 'VirtualTree', label: '虚拟树', category: '虚拟滚动', kind: 'mistora', description: '按展开状态呈现层级数据，为大型目录限制实际渲染节点数。' },
  { key: 'virtualSelect', name: 'VirtualSelect', label: '虚拟下拉', category: '虚拟滚动', kind: 'mistora', description: '在大量候选项中搜索、浏览和选择，保持可见列表轻量。' },
  { key: 'virtualMasonry', name: 'VirtualMasonry', label: '虚拟瀑布流', category: '虚拟滚动', kind: 'mistora', description: '把已知高度的卡片排成多列，只挂载视口附近的卡片。' },
] as const

export type ComponentInfo = (typeof componentCatalog)[number]
export type ComponentName = ComponentInfo['name']
export type ComponentKey = ComponentInfo['key']
export type ComponentCategory = ComponentInfo['category']
