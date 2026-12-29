<script setup lang="ts">
import { ref } from 'vue'
import { Switch } from '@mistora/ui'

const notify = ref(true)
</script>

<template>
  <div class="example-row">
    <Switch v-model:checked="notify" aria-label="库存告警通知">
      <template #checkedChildren>开启</template>
      <template #unCheckedChildren>关闭</template>
    </Switch>
    <span class="example-note">库存告警通知{{ notify ? '已开启' : '已关闭' }}</span>
  </div>
</template>
