export const foundationApi = {
  MistProvider: [
    ['mode', "'light' | 'dark'", 'light', '外观模式'],
    ['accent', 'string', '#385ce8', '主题强调色'],
    ['glass', 'boolean', 'true', '关闭时使用不透明背景'],
    ['blur', 'number', '20', '背景模糊半径，单位 px'],
    ['opacity', 'number', '随模式变化', '玻璃背景透明度，取值 0–1'],
  ],
  GlassCard: [
    ['默认插槽', 'VNode', '—', '容器内容'],
    ['原生属性与事件', 'HTMLAttributes', '—', '透传至卡片根节点'],
  ],
  ProTable: [
    ['title', 'string 或 ATable 标题函数', '—', '字符串用于工具栏标题；函数交给原表格'],
    ['heading / toolbar', '插槽', '—', '自定义标题或右侧工具区'],
    ['其他属性、事件、插槽', '与 ATable 一致', '—', '透传至 Ant Design Vue Table'],
  ],
  ProForm: [
    ['fields', 'readonly ProFormField[]', '必填', '字段类型、标签、选项、校验规则'],
    ['v-model', 'ProFormValues', '{}', '双向绑定的表单值'],
    ['layout', "'vertical' | 'horizontal' | 'inline'", 'vertical', '表单布局'],
    ['submitText / resetText', 'string', '提交 / 重置', '操作按钮文案'],
    ['loading', 'boolean', 'false', '提交按钮加载状态'],
    ['finish / finishFailed / reset', '事件', '—', '提交成功、校验未通过、清空字段'],
    ['field / actions', '插槽', '—', '自定义字段 { field, value, update } / 操作 { submit, reset }'],
  ],
  VirtualList: [
    ['items', 'readonly T[]', '必填', '列表数据'],
    ['itemKey', 'keyof T 或函数', '行索引', '唯一行标识'],
    ['height / rowHeight', 'number', '320 / 48', '容器高与固定行高（px）'],
    ['overscan', 'number', '6', '视口前后缓冲行数'],
    ['default / empty', '插槽', '—', '行内容 { item, index } / 空态'],
    ['scrollToIndex', '(index: number) => void', '—', '通过组件引用滚动到指定行'],
  ],
  VirtualTable: [
    ['dataSource', 'readonly T[]', '必填', '表格数据'],
    ['columns', 'readonly VirtualColumn[]', '必填', '列标题、字段、宽度与对齐'],
    ['rowKey', 'keyof T 或函数', '行索引', '唯一行标识'],
    ['height / rowHeight', 'number', '416 / 48', '含表头的总高与固定行高（px）'],
    ['overscan', 'number', '6', '视口前后缓冲行数'],
    ['bodyCell / empty', '插槽', '—', '单元格 { column, record, text, index } / 空态'],
    ['scrollToIndex', '(index: number) => void', '—', '通过组件引用滚动到指定行'],
  ],
} as const
