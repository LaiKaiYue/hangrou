<!--
  訂單摘要元件
  顯示購物車品項列表、數量、價格、規格資訊
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore } from '@/stores'
import { formatCurrency, formatSpec } from '@/utils/formatters'

const cartStore = useCartStore()

// 購物車品項
const items = computed(() => cartStore.items)

// 原價小計（未扣除任何折扣）
const subtotal = computed(() => cartStore.subtotal)

/**
 * 計算品項小計（原價 × 數量）
 */
const getItemSubtotal = (price: number, qty: number): number => {
  return price * qty
}

/**
 * 計算品項折扣後的價格
 */
const getItemFinalPrice = (price: number, qty: number, discount?: number): number => {
  const subtotal = price * qty
  return discount ? Math.max(0, subtotal - discount) : subtotal
}
</script>

<template>
  <div class="order-summary">
    <div class="summary-header">
      <h3 class="summary-title">訂單明細</h3>
    </div>

    <div class="summary-items">
      <div
        v-for="(item, index) in items"
        :key="`${item.itemId}-${index}`"
        class="summary-item"
      >
        <!-- 品項名稱和規格 -->
        <div class="item-info">
          <div class="item-name">{{ item.menuItem.name }}</div>
          <div v-if="formatSpec(item)" class="item-spec">
            {{ formatSpec(item) }}
          </div>
        </div>

        <!-- 數量和價格 -->
        <div class="item-pricing">
          <div class="item-quantity">
            × {{ item.qty }}
          </div>
          <div class="item-price">
            {{ formatCurrency(item.menuItem.price) }}
          </div>
          <div class="item-subtotal">
            {{ formatCurrency(getItemSubtotal(item.menuItem.price, item.qty)) }}
          </div>
        </div>

        <!-- 品項折扣（如果有） -->
        <div v-if="item.itemDiscount && item.itemDiscount > 0" class="item-discount">
          <span class="discount-label">💰 品項折扣：</span>
          <span class="discount-amount">-{{ formatCurrency(item.itemDiscount) }}</span>
        </div>

        <!-- 折扣後的品項總額 -->
        <div v-if="item.itemDiscount && item.itemDiscount > 0" class="item-final-price">
          <span class="final-label">折扣後：</span>
          <span class="final-amount">
            {{ formatCurrency(getItemFinalPrice(item.menuItem.price, item.qty, item.itemDiscount)) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 原價小計 -->
    <div class="summary-subtotal">
      <span class="subtotal-label">原價小計</span>
      <span class="subtotal-amount">{{ formatCurrency(subtotal) }}</span>
    </div>
  </div>
</template>

<style scoped>
.order-summary {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-header {
  padding-bottom: 12px;
  border-bottom: 2px solid var(--primary-color);
}

.summary-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0;
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 300px;
  overflow-y: auto;
}

.summary-item {
  padding: 12px;
  background-color: var(--gray-light);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-dark);
}

.item-spec {
  font-size: 13px;
  color: #666;
}

.item-pricing {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  font-size: 14px;
}

.item-quantity {
  color: #666;
}

.item-price {
  color: #666;
  text-align: center;
}

.item-subtotal {
  font-weight: 600;
  color: var(--text-dark);
  text-align: right;
}

.item-discount {
  display: flex;
  justify-content: space-between;
  padding: 6px 8px;
  background-color: #fff5f0;
  border-radius: 4px;
  font-size: 13px;
}

.discount-label {
  color: #666;
}

.discount-amount {
  font-weight: 600;
  color: var(--primary-color);
}

.item-final-price {
  display: flex;
  justify-content: space-between;
  padding-top: 6px;
  border-top: 1px dashed #ddd;
  font-size: 14px;
}

.final-label {
  color: #666;
}

.final-amount {
  font-weight: 600;
  color: var(--text-dark);
}

.summary-subtotal {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: var(--gray-light);
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
}

.subtotal-label {
  color: var(--text-dark);
}

.subtotal-amount {
  color: var(--primary-color);
  font-size: 18px;
}

/* 滾動條樣式 */
.summary-items::-webkit-scrollbar {
  width: 6px;
}

.summary-items::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.summary-items::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.summary-items::-webkit-scrollbar-thumb:hover {
  background: #999;
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .summary-title {
    font-size: 20px;
  }

  .item-name {
    font-size: 16px;
  }

  .item-spec {
    font-size: 14px;
  }

  .item-pricing {
    font-size: 15px;
  }

  .subtotal-label,
  .subtotal-amount {
    font-size: 18px;
  }

  .subtotal-amount {
    font-size: 20px;
  }
}
</style>
