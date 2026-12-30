<script setup lang="ts">
defineProps<{ error?: Error }>()
const reload = () => window.location.reload()
</script>

<template>
  <div class="route-status" :role="error ? 'alert' : 'status'">
    <template v-if="error">
      <p>页面加载失败，请检查网络后重试。</p>
      <div><button type="button" @click="reload">重新加载</button><a href="#home">返回首页</a></div>
    </template>
    <p v-else>正在加载…</p>
  </div>
</template>
