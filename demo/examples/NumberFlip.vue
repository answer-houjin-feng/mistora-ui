<script setup lang="ts">
import { ref } from 'vue'
import { NumberFlip } from '@mistora/ui'

const value = ref(1280.5)
const format: Intl.NumberFormatOptions = { style: 'currency', currency: 'CNY' }
const adjust = (amount: number) => { value.value = Math.round((value.value + amount) * 100) / 100 }
</script>

<template>
  <div class="balance">
    <span class="label">可用预算 · CNY</span>
    <NumberFlip :value="value" :format="format" class="amount" />
    <div class="actions">
      <button type="button" @click="adjust(-480.25)">扣除 ¥480.25</button>
      <button type="button" @click="adjust(225.5)">增加 ¥225.50</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.balance {
  display: grid;
  justify-items: start;
  gap: 8px;
  padding: 16px 18px;
  border: 1px solid var(--mist-border);
  border-radius: 16px;
  background: var(--mist-surface);
}

.label {
  color: var(--mist-muted);
  font-size: 12px;
  letter-spacing: .04em;
}

.amount {
  font-size: clamp(26px, 6vw, 43px);
  font-weight: 650;
  letter-spacing: -.05em;
  line-height: 1.15;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.actions button {
  min-height: 38px;
  border: 1px solid var(--mist-border);
  border-radius: 8px;
  padding: 5px 10px;
  background: var(--mist-soft);
  color: var(--mist-text);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
}

.actions button:hover {
  border-color: var(--mist-accent);
}

.actions button:focus-visible {
  outline: 2px solid var(--mist-accent);
  outline-offset: 2px;
}
</style>
