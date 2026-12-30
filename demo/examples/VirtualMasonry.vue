<script setup lang="ts">
import { ref } from 'vue'
import { VirtualMasonry, type VirtualMasonryProps } from '@mistora/ui'

interface Card { id: number; title: string; height: number; tag: string }
const heights = [110, 168, 224, 138]
const tags = ['研究笔记', '图片资料', '设计提案', '阅读摘要']
const cards: Card[] = Array.from({ length: 8_000 }, (_, index) => ({
  id: index,
  title: `灵感卡片 ${index + 1}`,
  height: heights[index % heights.length]!,
  tag: tags[index % tags.length]!,
}))
const columns = ref(3)
const itemKey: VirtualMasonryProps<Card>['itemKey'] = (card) => card.id
const itemHeight: VirtualMasonryProps<Card>['itemHeight'] = (card) => card.height
</script>

<template>
  <section>
    <p>8,000 张不同高度的卡片。滚动浏览，改变列数或缩窄窗口试试。</p>
    <p><label>最多显示 <select v-model.number="columns"><option :value="1">1 列</option><option :value="2">2 列</option><option :value="3">3 列</option></select></label></p>
    <VirtualMasonry :items="cards" :item-key="itemKey" :item-height="itemHeight" :columns="columns" :min-column-width="124" :height="320">
      <template #default="{ item }">
        <article class="mist-masonry-example-card">
          <small>{{ item.tag }}</small>
          <strong>{{ item.title }}</strong>
        </article>
      </template>
    </VirtualMasonry>
  </section>
</template>

<style scoped lang="scss">
.mist-masonry-example-card {
  box-sizing: border-box;
  display: grid;
  align-content: space-between;
  height: 100%;
  padding: 12px;
  border: 1px solid var(--mist-border, #d5def4);
  border-radius: 12px;
  background: linear-gradient(140deg, var(--mist-soft, #eef3ff), var(--mist-solid, #f8faff));
}
</style>
