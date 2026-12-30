import { defineComponent, getCurrentInstance, h, mergeProps, normalizeClass, shallowRef } from 'vue'
import type { Component, ComponentObjectPropsOptions, ComponentPublicInstance, CSSProperties } from 'vue'
import { useLayerBlur, useLayerClass } from '../surface'

type NativeComponent = new (...args: never[]) => { $props: object; $slots: object }
type LayerProp = 'popupClassName' | 'overlayClassName' | 'wrapClassName' | 'rootClassName'

/** 原生实例通过模板引用的 .native 访问，不伪装成原组件的静态 API。 */
export type MistControl<T extends NativeComponent> = new () =>
  ComponentPublicInstance<InstanceType<T>['$props']> & {
    readonly $slots: InstanceType<T>['$slots']
    readonly native: InstanceType<T> | null
  }

function runtimeProps(control: object): ComponentObjectPropsOptions | undefined {
  const props = (control as { props?: unknown }).props
  if (!props || typeof props !== 'object' || Array.isArray(props)) return undefined
  return props as ComponentObjectPropsOptions
}

function mergeDropdownStyle(style: unknown, blur: number): CSSProperties | CSSProperties[] {
  // 当前 Ant Select 只把 dropdownStyle 写到浮层；popupStyle 不会进入这条路径。
  const theme = { '--mist-blur': `${blur}px` } as CSSProperties
  if (!style) return theme
  if (Array.isArray(style)) return [...style as CSSProperties[], theme]
  if (typeof style === 'object') return { ...(style as CSSProperties), ...theme }
  return theme
}

export function adapt<T extends NativeComponent>(name: string, control: T, layerProp?: LayerProp): MistControl<T> {
  const className = `mist-control mist-${name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`
  const layerAttr = layerProp?.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`)
  return defineComponent({
    name: `Mist${name}`,
    // 使用原组件的属性定义，保留布尔转换、默认值和类型检查。
    props: runtimeProps(control),
    inheritAttrs: false,
    setup(_, { slots, expose }) {
      const native = shallowRef<InstanceType<T> | null>(null)
      const layer = layerProp ? useLayerClass() : null
      const blur = name === 'Select' ? useLayerBlur() : null
      const instance = getCurrentInstance()
      expose(new Proxy({} as { native: InstanceType<T> | null }, {
        get(_target, key) {
          if (key === 'native') return native.value
          const inner = native.value as Record<PropertyKey, unknown> | null
          const value = inner?.[key]
          return typeof value === 'function' ? value.bind(inner) : value
        },
        has(_target, key) {
          return key === 'native' || (native.value != null && key in native.value)
        },
      }))
      return () => {
        // vnode.props 是父组件实际传入的属性、事件和 v-model，不含未传入项的默认值。
        const passed = { ...instance?.vnode.props }
        const forwarded = mergeProps({ class: className }, passed, { ref: native })
        if (layerProp && layerAttr && layer) {
          forwarded[layerProp] = normalizeClass([
            passed[layerProp],
            passed[layerAttr],
            // Ant Select 在 popupClassName 有值时会忽略已弃用的 dropdownClassName。
            layerProp === 'popupClassName' ? passed.dropdownClassName : undefined,
            layerProp === 'popupClassName' ? passed['dropdown-class-name'] : undefined,
            layer.value,
          ])
          delete forwarded[layerAttr]
        }
        if (blur) {
          forwarded.dropdownStyle = mergeDropdownStyle(passed.dropdownStyle ?? passed['dropdown-style'], blur.value)
          delete forwarded['dropdown-style']
        }
        return h(control as Component, forwarded, slots)
      }
    },
  }) as unknown as MistControl<T>
}
