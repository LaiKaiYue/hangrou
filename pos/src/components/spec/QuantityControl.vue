<!--
  數量調整控制器
  提供增減數量的按鈕和數量顯示
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSpecStore } from '@/stores'
import { useTouch } from '@/composables'

const specStore = useSpecStore()
const { createTouchHandlers } = useTouch()

// 當前數量
const quantity = computed(() => specStore.qty)

/**
 * 減少數量
 */
const handleDecrement = (): void => {
  specStore.decrementQuantity()
}

/**
 * 增加數量
 */
const handleIncrement = (): void => {
  specStore.incrementQuantity()
}

/**
 * 檢查是否可以減少（數量 > 1）
 */
const canDecrement = computed(() => quantity.value > 1)
</script>

<template>
  <div class="quantity-control">
    <div class="quantity-label">數量</div>
    <div class="quantity-buttons">
      <button
        :class="['qty-btn', 'decrement', { disabled: !canDecrement }]"
        :disabled="!canDecrement"
        v-bind="createTouchHandlers(handleDecrement)"
      >
        −
      </button>
      <div class="qty-display">{{ quantity }}</div>
      <button
        class="qty-btn increment"
        v-bind="createTouchHandlers(handleIncrement)"
      >
        +
      </button>
    </div>
  </div>
</template>

<style scoped>
.quantity-control {
  margin-bottom: 16px;
}

.quantity-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.quantity-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.qty-btn {
  width: 48px;
  height: 48px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  color: var(--text-dark);
  font-size: 24px;
  font-weight: 500;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn:not(.disabled):hover {
  background-color: var(--gray-light);
}

.qty-btn.pressed {
  transform: scale(0.95);
}

.qty-btn.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-display {
  min-width: 60px;
  text-align: center;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .qty-btn {
    width: 56px;
    height: 56px;
    font-size: 28px;
  }

  .qty-display {
    min-width: 80px;
    font-size: 28px;
  }

  .quantity-buttons {
    gap: 20px;
  }
}
</style>
