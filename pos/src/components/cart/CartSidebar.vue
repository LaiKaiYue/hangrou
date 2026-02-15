<!--
  購物車側邊欄
  顯示購物車品項列表、自動折扣明細和底部摘要
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore, useDiscountStore, useConfigStore } from '@/stores'
import { formatCurrency } from '@/utils/formatters'
import CartItem from './CartItem.vue'
import CartFooter from './CartFooter.vue'
import EmptyCart from './EmptyCart.vue'
import type { DiscountRule } from '@/types'

const cartStore = useCartStore()
const discountStore = useDiscountStore()
const configStore = useConfigStore()

// 購物車是否為空
const isEmpty = computed(() => cartStore.items.length === 0)

// 自動折扣金額
const autoDiscount = computed(() => discountStore.autoDiscount)

// 是否有自動折扣
const hasAutoDiscount = computed(() => autoDiscount.value > 0)

// 套用的折扣規則明細
const appliedDiscounts = computed(() => {
  return discountStore.rules
    .map(rule => {
      const discountAmount = discountStore.getRuleDiscount(rule.id)
      if (discountAmount > 0) {
        return {
          rule,
          amount: discountAmount,
          description: getRuleDescription(rule)
        }
      }
      return null
    })
    .filter(item => item !== null)
})

// 獲取規則描述文字
const getRuleDescription = (rule: DiscountRule): string => {
  let target = ''

  if (rule.type === 'item') {
    target = rule.itemName || '未知品項'
  } else if (rule.type === 'category') {
    // 從 categoryNames 取得分類名稱
    const categoryName = rule.category ? configStore.categoryNames[rule.category] : rule.category
    target = `${categoryName}類`
  } else if (rule.type === 'total') {
    target = '任何品項'
  } else if (rule.type === 'price' && rule.priceThreshold) {
    target = `${formatCurrency(rule.priceThreshold)} 的品項`
  }

  return `購買 ${rule.quantity} 串${target}`
}

// 結帳處理（由 CartFooter emit）
const handleCheckout = (): void => {
  // 由 CartFooter 已經打開 CheckoutModal
  console.log('開始結帳流程')
}

// 清空購物車處理（由 CartFooter emit）
const handleClear = (): void => {
  console.log('購物車已清空')
}
</script>

<template>
  <div class="cart-sidebar">
    <!-- 購物車標題 -->
    <div class="cart-header">
      <h2 class="cart-title">購物車</h2>
    </div>

    <!-- 購物車內容 -->
    <div class="cart-body">
      <!-- 空購物車狀態 -->
      <EmptyCart v-if="isEmpty" />

      <!-- 購物車品項列表 -->
      <template v-else>
        <div class="cart-items">
          <CartItem
            v-for="(item, index) in cartStore.items"
            :key="`${item.itemId}-${index}`"
            :item="item"
            :index="index"
          />
        </div>

        <!-- 自動折扣明細 -->
        <div v-if="hasAutoDiscount" class="auto-discount-section">
          <div class="discount-header">
            <span class="discount-label">🎉 自動折扣</span>
            <span class="discount-amount">-{{ formatCurrency(autoDiscount) }}</span>
          </div>

          <!-- 折扣規則明細 -->
          <div class="discount-details">
            <div
              v-for="discount in appliedDiscounts"
              :key="discount.rule.id"
              class="discount-item"
            >
              <span class="discount-desc">{{ discount.description }}</span>
              <span class="discount-value">-{{ formatCurrency(discount.amount) }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- 購物車底部 -->
    <CartFooter
      @checkout="handleCheckout"
      @clear="handleClear"
    />
  </div>
</template>

<style scoped>
.cart-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: white;
  overflow: hidden;
}

/* 購物車標題 */
.cart-header {
  padding: 16px;
  background-color: #f9f9f9;
  border-bottom: 2px solid #f0f0f0;
  flex-shrink: 0;
}

.cart-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

/* 購物車內容 */
.cart-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

/* 購物車品項列表 */
.cart-items {
  margin-bottom: 16px;
}

/* 自動折扣區塊 */
.auto-discount-section {
  padding: 12px;
  background-color: #fff5f0;
  border: 2px dashed var(--primary-color, #ff6b35);
  border-radius: 8px;
  margin-bottom: 16px;
}

.discount-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 107, 53, 0.2);
}

.discount-label {
  font-size: 15px;
  font-weight: bold;
  color: var(--primary-color, #ff6b35);
}

.discount-amount {
  font-size: 16px;
  font-weight: bold;
  color: var(--primary-color, #ff6b35);
}

.discount-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.discount-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.discount-desc {
  font-size: 13px;
  color: #666;
  flex: 1;
}

.discount-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-color, #ff6b35);
}

.discount-hint {
  font-size: 13px;
  color: #999;
  margin: 0;
}

/* 滾動條樣式 */
.cart-body::-webkit-scrollbar {
  width: 6px;
}

.cart-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.cart-body::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.cart-body::-webkit-scrollbar-thumb:hover {
  background: #aaa;
}

/* 響應式設計 */
@media (max-width: 968px) {
  .cart-header {
    padding: 12px;
  }

  .cart-title {
    font-size: 18px;
  }

  .cart-body {
    padding: 12px;
  }

  .auto-discount-section {
    padding: 10px;
  }

  .discount-label {
    font-size: 14px;
  }

  .discount-amount {
    font-size: 15px;
  }

  .discount-desc {
    font-size: 12px;
  }

  .discount-value {
    font-size: 13px;
  }

  .discount-hint {
    font-size: 12px;
  }
}
</style>
