<script setup lang="ts">
import { ref } from 'vue'
import { PermissionButton } from '@mistora/ui'

const canPublish = ref(false)
const publishCount = ref(0)
</script>

<template>
  <label><input v-model="canPublish" type="checkbox" /> 拥有发布权限</label>
  <p>
    <PermissionButton :allowed="canPublish" type="primary" denied-text="当前没有发布权限" @click="publishCount++">
      发布项目
    </PermissionButton>
  </p>
  <p>已发布 {{ publishCount }} 次</p>
</template>
