<script setup lang="ts">
import { ref } from 'vue'
import { TabPane } from 'ant-design-vue'
import { Tabs } from '@mistora/ui'

const activeKey = ref('pending')
</script>

<template>
  <div class="example-stack">
    <Tabs v-model:activeKey="activeKey" size="small">
      <TabPane key="pending" tab="待审批">3 条报销单待审批</TabPane>
      <TabPane key="approved" tab="已审批">本周已审批 12 条报销单</TabPane>
    </Tabs>
  </div>
</template>
