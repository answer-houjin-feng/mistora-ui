import type { ButtonProps, ModalProps, SelectProps } from 'ant-design-vue'
import { Button, Modal, Select } from '../src'

type PropsOf<T extends abstract new (...args: never[]) => { $props: object }> = InstanceType<T>['$props']
type Assert<T extends true> = T
type Covered<Expected, Actual> = Exclude<keyof Expected, keyof Actual> extends never ? true : false

export type PassthroughChecks = [
  Assert<Covered<ButtonProps, PropsOf<typeof Button>>>,
  Assert<Covered<SelectProps, PropsOf<typeof Select>>>,
  Assert<Covered<ModalProps, PropsOf<typeof Modal>>>,
]
