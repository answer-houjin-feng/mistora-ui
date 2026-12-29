<script setup lang="ts">
import { ref } from 'vue'
import { Button, Modal } from '@mistora/ui'

const open = ref(false)
const result = ref('待确认')

function confirmAudit() {
  result.value = '已确认'
  open.value = false
}
</script>

<template>
  <div class="example-row">
    <Button type="primary" @click="open = true">查看盘点结果</Button>
    <span class="example-note">{{ result }}</span>
    <Modal v-model:open="open" title="确认盘点结果" ok-text="确认" cancel-text="返回" @ok="confirmAudit">
      本批次抽查 24 件，账实相符。确认后仅更新本示例的状态。
    </Modal>
  </div>
</template>
