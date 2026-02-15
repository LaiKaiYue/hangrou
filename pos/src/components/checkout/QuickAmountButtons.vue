<!--
  快速金額按鈕元件
  提供快速金額累加、收全額、歸零功能
-->
<script setup lang="ts">
import { useTouch } from '@/composables'

// Props
interface Props {
  modelValue: number
  total: number
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const { createTouchHandlers } = useTouch()

// 快速金額選項
const quickAmounts = [100, 500, 1000]

/**
 * 快速金額累加
 */
const addQuickAmount = (amount: number): void => {
  emit('update:modelValue', props.modelValue + amount)
}

/**
 * 收全額（填入應收總額）
 */
const fillTotal = (): void => {
  emit('update:modelValue', props.total)
}

/**
 * 歸零（清空輸入）
 */
const reset = (): void => {
  emit('update:modelValue', 0)
}
</script>

<template>
  <div class="quick-amount-buttons">
    <!-- 快速金額按鈕 -->
    <button
      v-for="amount in quickAmounts"
      :key="amount"
      class="quick-btn"
      v-bind="createTouchHandlers(() => addQuickAmount(amount))"
    >
      +${{ amount }}
    </button>

    <!-- 收全額按鈕 -->
    <button
      class="full-btn"
      v-bind="createTouchHandlers(fillTotal)"
    >
      收全額
    </button>

    <!-- 歸零按鈕 -->
    <button
      class="reset-btn"
      :disabled="modelValue === 0"
      v-bind="createTouchHandlers(reset)"
    >
      歸零
    </button>
  </div>
</template>

<style scoped>
.quick-amount-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.quick-btn,
.full-btn,
.reset-btn {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.quick-btn {
  color: var(--primary-color);
  border-color: var(--primary-color);
}

.quick-btn:hover {
  background-color: var(--primary-color);
  color: #fff;
}

.quick-btn.pressed {
  transform: scale(0.95);
}

.full-btn {
  grid-column: span 2;
  background-color: #27ae60;
  color: #fff;
  border-color: #27ae60;
}

.full-btn:hover {
  background-color: #229954;
}

.full-btn.pressed {
  transform: scale(0.95);
}

.reset-btn {
  background-color: #95a5a6;
  color: #fff;
  border-color: #95a5a6;
}

.reset-btn:hover:not(:disabled) {
  background-color: #7f8c8d;
}

.reset-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.reset-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .quick-btn,
  .full-btn,
  .reset-btn {
    padding: 14px;
    font-size: 16px;
  }
}
</style>
