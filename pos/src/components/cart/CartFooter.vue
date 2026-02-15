<!--
  購物車底部
  顯示摘要資訊和操作按鈕
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore, useDiscountStore, useUiStore, useConfigStore } from '@/stores'
import { useTouch } from '@/composables'
import { formatCurrency } from '@/utils/formatters'

const cartStore = useCartStore()
const discountStore = useDiscountStore()
const uiStore = useUiStore()
const configStore = useConfigStore()

// Emits
const emit = defineEmits<{
  (e: 'checkout'): void
  (e: 'clear'): void
}>()

// 購物車統計
const itemCount = computed(() => cartStore.itemCount)
const subtotal = computed(() => cartStore.subtotal)
const autoDiscount = computed(() => discountStore.autoDiscount)
const manualDiscount = computed(() => discountStore.manualDiscount)
const totalDiscount = computed(() => autoDiscount.value + manualDiscount.value)

// 最終總計
const finalTotal = computed(() => {
  return Math.max(0, subtotal.value - totalDiscount.value)
})

// 購物車是否為空
const isEmpty = computed(() => cartStore.items.length === 0)

// 生效的折扣規則數量
const activeRuleCount = computed(() => {
  return discountStore.rules.filter(rule => {
    let qualifiedQty = 0

    if (rule.type === 'item') {
      qualifiedQty = cartStore.items
        .filter(item => item.itemId === rule.itemId)
        .reduce((sum, item) => sum + item.qty, 0)
    } else if (rule.type === 'category') {
      qualifiedQty = cartStore.items
        .filter(item => item.menuItem.category === rule.category)
        .reduce((sum, item) => sum + item.qty, 0)
    } else if (rule.type === 'total') {
      qualifiedQty = cartStore.itemCount
    } else if (rule.type === 'price' && rule.priceThreshold) {
      qualifiedQty = cartStore.items
        .filter(item => item.menuItem.price === rule.priceThreshold)
        .reduce((sum, item) => sum + item.qty, 0)
    }

    return qualifiedQty >= rule.quantity
  }).length
})

// 結帳處理
const handleCheckout = (): void => {
  if (isEmpty.value) {
    alert('請先點選商品')
    return
  }
  emit('checkout')
  uiStore.openCheckoutModal()
}

// 清空購物車
const handleClear = (): void => {
  if (isEmpty.value) return

  if (confirm('確定要清空購物車？')) {
    cartStore.clearCart()
    emit('clear')
  }
}

// 觸控優化
const { createTouchHandlers } = useTouch({
  enableVibration: true,
  enableVisualFeedback: true
})
</script>

<template>
  <div class="cart-footer">
    <!-- 摘要資訊 -->
    <div class="cart-summary">
      <div class="summary-row">
        <span class="summary-label">總件數</span>
        <span class="summary-value">{{ itemCount }} 件</span>
      </div>

      <div class="summary-row">
        <span class="summary-label">小計</span>
        <span class="summary-value">{{ formatCurrency(subtotal) }}</span>
      </div>

      <div v-if="totalDiscount > 0" class="discount-wrapper">
        <div class="summary-row discount">
          <span class="summary-label">折扣</span>
          <span class="summary-value">-{{ formatCurrency(totalDiscount) }}</span>
        </div>
        <div v-if="activeRuleCount > 0" class="discount-hint">
          {{ activeRuleCount }} 個優惠生效中
        </div>
      </div>

      <div class="summary-row total">
        <span class="summary-label">總計</span>
        <span class="summary-value">{{ formatCurrency(finalTotal) }}</span>
      </div>
    </div>

    <!-- 操作按鈕 -->
    <div class="cart-actions">
      <button
        class="clear-btn"
        :disabled="isEmpty"
        v-bind="createTouchHandlers(handleClear)"
      >
        清空
      </button>
      <button
        class="checkout-btn"
        :disabled="isEmpty"
        v-bind="createTouchHandlers(handleCheckout)"
      >
        結帳
      </button>
    </div>
  </div>
</template>

<style scoped>
.cart-footer {
  padding: 16px;
  background-color: white;
  border-top: 2px solid #f0f0f0;
  flex-shrink: 0;
}

.cart-summary {
  margin-bottom: 16px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  font-size: 15px;
}

.summary-label {
  color: #666;
}

.summary-value {
  font-weight: 500;
  color: #333;
}

.summary-row.discount {
  color: var(--primary-color, #ff6b35);
}

.summary-row.discount .summary-value {
  color: var(--primary-color, #ff6b35);
}

.discount-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.discount-hint {
  padding-left: 4px;
  font-size: 12px;
  color: #999;
  font-style: italic;
}

.summary-row.total {
  padding-top: 12px;
  border-top: 2px solid #f0f0f0;
  font-size: 18px;
  font-weight: bold;
}

.summary-row.total .summary-label,
.summary-row.total .summary-value {
  color: var(--primary-color, #ff6b35);
}

.cart-actions {
  display: flex;
  gap: 12px;
}

.clear-btn,
.checkout-btn {
  flex: 1;
  padding: 14px 0;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.clear-btn {
  background-color: #f0f0f0;
  color: #666;
}

.clear-btn:hover:not(:disabled) {
  background-color: #e0e0e0;
}

.checkout-btn {
  background-color: var(--primary-color, #ff6b35);
  color: white;
}

.checkout-btn:hover:not(:disabled) {
  background-color: var(--secondary-color, #ff8c42);
}

.clear-btn:disabled,
.checkout-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.clear-btn.pressed:not(:disabled),
.checkout-btn.pressed:not(:disabled) {
  transform: scale(0.95);
}

/* 響應式設計 */
@media (max-width: 968px) {
  .cart-footer {
    padding: 12px;
  }

  .summary-row {
    font-size: 14px;
  }

  .summary-row.total {
    font-size: 16px;
  }

  .clear-btn,
  .checkout-btn {
    padding: 12px 0;
    font-size: 15px;
  }
}
</style>
