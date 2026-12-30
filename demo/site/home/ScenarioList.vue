<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import { scenarioEntries } from './scenarios'
</script>

<template>
  <section class="scenarios site-wrap" aria-labelledby="scenarios-title">
    <div class="scenarios-intro">
      <h2 id="scenarios-title">从你要做的页面开始</h2>
      <p>按常见的后台场景挑选组件，点开即可试用并复制示例代码。</p>
      <a class="text-link" href="#components">浏览全部组件 <ArrowRight :size="16" aria-hidden="true" /></a>
    </div>
    <ul class="scenario-list">
      <li v-for="scenario in scenarioEntries" :key="scenario.title" class="scenario">
        <svg class="scenario-glyph" viewBox="0 0 32 32" aria-hidden="true"><path :d="scenario.glyph" /></svg>
        <div class="scenario-copy">
          <h3><a :href="`#${scenario.components[0]!.key}`">{{ scenario.title }}<ArrowUpRight :size="17" aria-hidden="true" /></a></h3>
          <p>{{ scenario.description }}</p>
        </div>
        <ul class="scenario-links" :aria-label="`${scenario.title}相关组件`">
          <li v-for="item in scenario.components" :key="item.key">
            <a :href="`#${item.key}`"><span>{{ item.name }}</span><small>{{ item.label }}</small></a>
          </li>
        </ul>
      </li>
    </ul>
  </section>
</template>
