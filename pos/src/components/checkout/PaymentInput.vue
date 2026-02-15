<!--
  付款金額輸入元件
  包含輸入框和快速金額按鈕
-->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { formatCurrency } from '@/utils/formatters'
import QuickAmountButtons from './QuickAmountButtons.vue'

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

// 內部輸入值（字串格式）
const inputValue = ref<string>(props.modelValue > 0 ? String(props.modelValue) : '')

// 監聽 props.modelValue 變化
watch(() => props.modelValue, (newValue) => {
  inputValue.value = newValue > 0 ? String(newValue) : ''
})

/**
 * 處理輸入（僅允許數字）
 */
const handleInput = (event: Event): void => {
  const target = event.target as HTMLInputElement
  const value = target.value.replace(/[^\d]/g, '')
  target.value = value
  inputValue.value = value

  const numValue = parseInt(value) || 0
  emit('update:modelValue', numValue)
}

/**
 * 處理快速金額按鈕更新
 */
const handleQuickAmount = (value: number): void => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="payment-input">
    <div class="input-header">
      <span class="input-label">實收金額</span>
      <span class="total-label">應收：{{ formatCurrency(total) }}</span>
    </div>

    <!-- 付款金額輸入框 -->
    <input
      :value="inputValue"
      type="number"
      inputmode="numeric"
      pattern="[0-9]*"
      placeholder="請輸入實收金額"
      class="amount-input"
      @input="handleInput"
    />

    <!-- 快速金額按鈕 -->
    <QuickAmountButtons
      :model-value="modelValue"
      :total="total"
      @update:model-value="handleQuickAmount"
    />
  </div>
</template>

<style scoped>
.payment-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.input-label {
  font-weight: 600;
  color: var(--text-dark);
}

.total-label {
  color: #666;
  font-weight: 500;
}

.amount-input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 24px;
  font-weight: 600;
  text-align: center;
  color: var(--text-dark);
  -webkit-user-select: text;
  user-select: text;
}

.amount-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.amount-input::placeholder {
  color: #ccc;
  font-size: 16px;
  font-weight: 400;
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .input-header {
    font-size: 16px;
  }

  .amount-input {
    padding: 16px 18px;
    font-size: 28px;
  }

  .amount-input::placeholder {
    font-size: 18px;
  }
}
</style>
