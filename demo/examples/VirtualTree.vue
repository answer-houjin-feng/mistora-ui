<script setup lang="ts">
import { ref } from 'vue'
import { VirtualTree, type VirtualTreeKey, type VirtualTreeNode } from '@mistora/ui'

const nodes: VirtualTreeNode[] = Array.from({ length: 500 }, (_, group) => ({
  key: `部门-${group}`,
  label: `研发部门 ${group + 1}`,
  children: Array.from({ length: 40 }, (_, member) => ({
    key: `成员-${group}-${member}`,
    label: `成员 ${group + 1} / ${member + 1}`,
    disabled: member === 0,
  })),
}))
const expandedKeys = ref<readonly VirtualTreeKey[]>([nodes[0]!.key])
const selectedKey = ref<VirtualTreeKey | null>(null)
</script>

<template>
  <section>
    <p>500 个部门、20,000 名成员。点击箭头展开；用方向键和回车浏览、选择。</p>
    <p>当前选择：{{ selectedKey ?? '未选择' }}</p>
    <VirtualTree
      v-model:expanded-keys="expandedKeys"
      v-model:selected-key="selectedKey"
      :nodes="nodes"
      :height="280"
      aria-label="组织架构"
    />
  </section>
</template>
