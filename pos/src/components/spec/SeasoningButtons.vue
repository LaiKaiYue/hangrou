<!--
  調味選擇按鈕組
  提供蔥、蒜、醬三組調味選項，每組 4 個選項
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSpecStore } from '@/stores'
import { useTouch } from '@/composables'
import type { CustomOption } from '@/types'

const specStore = useSpecStore()
const { createTouchHandlers } = useTouch()

/**
 * 調味選項配置
 */
interface SeasoningConfig {
  label: string
  options: CustomOption[]
  getter: () => CustomOption
  setter: (value: CustomOption) => void
}

// 調味選項配置
const seasonings: SeasoningConfig[] = [
  {
    label: '蔥',
    options: ['', '蔥多', '蔥少', '去蔥'],
    getter: () => specStore.onion,
    setter: (value: CustomOption) => specStore.setOnion(value)
  },
  {
    label: '蒜',
    options: ['', '蒜多', '蒜少', '去蒜'],
    getter: () => specStore.garlic,
    setter: (value: CustomOption) => specStore.setGarlic(value)
  },
  {
    label: '醬',
    options: ['', '醬多', '醬少', '去醬'],
    getter: () => specStore.sauce,
    setter: (value: CustomOption) => specStore.setSauce(value)
  }
]

/**
 * 選項顯示文字（空字串顯示為「正常」）
 */
const getOptionLabel = (option: CustomOption, label: string): string => {
  return option === '' ? '正常' : option
}
</script>

<template>
  <div class="seasoning-buttons">
    <div
      v-for="seasoning in seasonings"
      :key="seasoning.label"
      class="seasoning-group"
    >
      <div class="seasoning-label">{{ seasoning.label }}</div>
      <div class="seasoning-options">
        <button
          v-for="option in seasoning.options"
          :key="option"
          :class="[
            'seasoning-btn',
            { active: seasoning.getter() === option }
          ]"
          v-bind="createTouchHandlers(() => seasoning.setter(option))"
        >
          {{ getOptionLabel(option, seasoning.label) }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.seasoning-buttons {
  margin-bottom: 16px;
}

.seasoning-group {
  margin-bottom: 12px;
}

.seasoning-group:last-child {
  margin-bottom: 0;
}

.seasoning-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.seasoning-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.seasoning-btn {
  padding: 10px 0;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  color: var(--text-dark);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.seasoning-btn.active {
  background-color: var(--primary-color);
  color: #fff;
  border-color: var(--primary-color);
}

.seasoning-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .seasoning-group {
    margin-bottom: 16px;
  }

  .seasoning-options {
    gap: 12px;
  }

  .seasoning-btn {
    padding: 12px 0;
    font-size: 15px;
  }
}
</style>
