<!--
  品項折扣輸入元件
  提供快速折扣按鈕和自訂金額輸入
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSpecStore } from '@/stores'
import { useTouch } from '@/composables'
import { formatCurrency } from '@/utils'

const specStore = useSpecStore()
const { createTouchHandlers } = useTouch()

// 快速折扣金額選項
const quickAmounts = [10, 20, 50]

// 自訂折扣輸入值
const customInput = ref<string>('')

// 當前折扣金額
const currentDiscount = computed(() => specStore.itemDiscount)

/**
 * 快速折扣（累加模式）
 */
const applyQuickDiscount = (amount: number): void => {
  const newDiscount = currentDiscount.value + amount
  specStore.setItemDiscount(newDiscount)
}

/**
 * 套用自訂折扣
 */
const applyCustomDiscount = (): void => {
  const amount = parseInt(customInput.value)
  if (!isNaN(amount) && amount > 0) {
    specStore.setItemDiscount(amount)
    customInput.value = ''
  }
}

/**
 * 清除折扣
 */
const clearDiscount = (): void => {
  specStore.setItemDiscount(0)
  customInput.value = ''
}

/**
 * 處理輸入驗證（僅允許數字）
 */
const handleInput = (event: Event): void => {
  const target = event.target as HTMLInputElement
  target.value = target.value.replace(/[^\d]/g, '')
  customInput.value = target.value
}
</script>

<template>
  <div class="item-discount-input">
    <div class="discount-label">
      品項折扣
      <span v-if="currentDiscount > 0" class="discount-amount">
        -{{ formatCurrency(currentDiscount) }}
      </span>
    </div>

    <!-- 快速折扣按鈕 -->
    <div class="quick-discounts">
      <button
        v-for="amount in quickAmounts"
        :key="amount"
        class="quick-btn"
        v-bind="createTouchHandlers(() => applyQuickDiscount(amount))"
      >
        -${{ amount }}
      </button>
    </div>

    <!-- 自訂折扣輸入 -->
    <div class="custom-discount">
      <input
        v-model="customInput"
        type="number"
        inputmode="numeric"
        pattern="[0-9]*"
        placeholder="自訂金額"
        class="custom-input"
        @input="handleInput"
      />
      <button
        class="apply-btn"
        :disabled="!customInput"
        @click="applyCustomDiscount"
      >
        套用
      </button>
      <button
        v-if="currentDiscount > 0"
        class="clear-btn"
        v-bind="createTouchHandlers(clearDiscount)"
      >
        清除
      </button>
    </div>
  </div>
</template>

<style scoped>
.item-discount-input {
  margin-bottom: 16px;
  padding: 12px;
  background-color: var(--gray-light);
  border-radius: 8px;
}

.discount-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.discount-amount {
  color: var(--primary-color);
  font-weight: 600;
  font-size: 15px;
}

.quick-discounts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}

.quick-btn {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  color: var(--primary-color);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.quick-btn.pressed {
  transform: scale(0.95);
}

.custom-discount {
  display: flex;
  gap: 8px;
}

.custom-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  font-size: 14px;
  -webkit-user-select: text;
  user-select: text;
}

.custom-input::placeholder {
  color: #999;
}

.apply-btn,
.clear-btn {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.apply-btn {
  background-color: var(--primary-color);
  color: #fff;
}

.apply-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.clear-btn {
  background-color: #e74c3c;
  color: #fff;
}

.clear-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .item-discount-input {
    padding: 16px;
  }

  .quick-discounts {
    gap: 12px;
    margin-bottom: 12px;
  }

  .quick-btn {
    padding: 12px;
    font-size: 15px;
  }

  .custom-input,
  .apply-btn,
  .clear-btn {
    padding: 12px 16px;
    font-size: 15px;
  }
}
</style>
