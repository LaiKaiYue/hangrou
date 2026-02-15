<!--
  單個購物車項
  顯示品項資訊、數量調整、刪除按鈕
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore, useUiStore } from '@/stores'
import { useTouch } from '@/composables'
import { formatCurrency, formatSpec } from '@/utils/formatters'
import type { CartItem } from '@/types'

// Props
interface Props {
  item: CartItem
  index: number
}

const props = defineProps<Props>()

const cartStore = useCartStore()
const uiStore = useUiStore()

// 格式化規格資訊
const specText = computed(() => formatSpec(props.item))

// 品項折扣顯示
const hasDiscount = computed(() => {
  return props.item.itemDiscount !== undefined && props.item.itemDiscount > 0
})

// 小計計算（原價 × 數量）
const itemSubtotal = computed(() => {
  return props.item.menuItem.price * props.item.qty
})

// 折扣後小計
const finalSubtotal = computed(() => {
  return itemSubtotal.value - (props.item.itemDiscount || 0)
})

// 數量增加
const increaseQty = (): void => {
  const newQty = props.item.qty + 1
  cartStore.updateItemQuantity(props.index, newQty)
}

// 數量減少
const decreaseQty = (): void => {
  const newQty = Math.max(1, props.item.qty - 1)
  cartStore.updateItemQuantity(props.index, newQty)
}

// 刪除品項
const removeItem = (): void => {
  if (confirm('確定要刪除此品項？')) {
    cartStore.removeItem(props.index)
  }
}

// 編輯規格
const editItem = (): void => {
  uiStore.openSpecModal()
  uiStore.setCurrentEditIndex(props.index)
}

// 觸控優化
const { createTouchHandlers } = useTouch({
  enableVibration: true,
  enableVisualFeedback: true
})
</script>

<template>
  <div class="cart-item">
    <div class="item-header">
      <h4 class="item-name">{{ item.menuItem.name }}</h4>
      <button
        class="delete-btn"
        v-bind="createTouchHandlers(removeItem)"
        title="刪除"
      >
        🗑️
      </button>
    </div>

    <div class="item-details">
      <!-- 規格資訊 -->
      <p v-if="specText" class="item-spec">{{ specText }}</p>

      <!-- 價格資訊 -->
      <div class="item-pricing">
        <span class="item-unit-price">
          {{ formatCurrency(item.menuItem.price) }} × {{ item.qty }}
        </span>
        <span class="item-subtotal">
          {{ formatCurrency(itemSubtotal) }}
        </span>
      </div>

      <!-- 品項折扣 -->
      <div v-if="hasDiscount" class="item-discount">
        💰 品項折扣：-{{ formatCurrency(item.itemDiscount!) }}
      </div>

      <!-- 折扣後小計 -->
      <div v-if="hasDiscount" class="item-final">
        小計：{{ formatCurrency(finalSubtotal) }}
      </div>
    </div>

    <div class="item-actions">
      <!-- 數量調整 -->
      <div class="qty-controls">
        <button
          class="qty-btn"
          v-bind="createTouchHandlers(decreaseQty)"
        >
          −
        </button>
        <span class="qty-display">{{ item.qty }}</span>
        <button
          class="qty-btn"
          v-bind="createTouchHandlers(increaseQty)"
        >
          +
        </button>
      </div>

      <!-- 編輯按鈕 -->
      <button
        class="edit-btn"
        v-bind="createTouchHandlers(editItem)"
      >
        編輯
      </button>
    </div>
  </div>
</template>

<style scoped>
.cart-item {
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
  margin-bottom: 12px;
  border: 1px solid #e0e0e0;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.item-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.delete-btn {
  padding: 4px 8px;
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.delete-btn:hover {
  opacity: 1;
}

.delete-btn.pressed {
  transform: scale(0.9);
}

.item-details {
  margin-bottom: 8px;
}

.item-spec {
  font-size: 13px;
  color: #666;
  margin: 0 0 4px 0;
}

.item-pricing {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.item-unit-price {
  font-size: 13px;
}

.item-subtotal {
  font-weight: 500;
  color: #333;
}

.item-discount {
  font-size: 13px;
  color: var(--primary-color, #ff6b35);
  margin-bottom: 4px;
}

.item-final {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  text-align: right;
}

.item-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.qty-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qty-btn {
  width: 32px;
  height: 32px;
  background-color: var(--primary-color, #ff6b35);
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.qty-btn:hover {
  background-color: var(--secondary-color, #ff8c42);
}

.qty-btn.pressed {
  transform: scale(0.9);
}

.qty-display {
  font-size: 16px;
  font-weight: bold;
  min-width: 24px;
  text-align: center;
}

.edit-btn {
  padding: 6px 16px;
  background-color: #f0f0f0;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: background-color 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.edit-btn:hover {
  background-color: #e0e0e0;
}

.edit-btn.pressed {
  transform: scale(0.95);
}

/* 響應式設計 */
@media (max-width: 968px) {
  .cart-item {
    padding: 10px;
  }

  .item-name {
    font-size: 15px;
  }

  .qty-btn {
    width: 28px;
    height: 28px;
    font-size: 16px;
  }

  .qty-display {
    font-size: 15px;
  }

  .edit-btn {
    padding: 5px 12px;
    font-size: 13px;
  }
}
</style>
