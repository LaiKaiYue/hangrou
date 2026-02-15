<!--
  折扣區塊元件
  顯示品項折扣、自動折扣、手動折扣分層資訊
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCartStore, useDiscountStore, useConfigStore } from '@/stores'
import { useTouch } from '@/composables'
import { formatCurrency } from '@/utils/formatters'

const cartStore = useCartStore()
const discountStore = useDiscountStore()
const configStore = useConfigStore()
const { createTouchHandlers } = useTouch()

// 快速折扣金額選項
const quickAmounts = [10, 20, 50]

// 自訂折扣輸入
const customDiscountInput = ref<string>('')

// 折扣原因輸入
const discountReasonInput = ref<string>('')

// 小計（品項折扣後）
const subtotalAfterItemDiscount = computed(() => cartStore.subtotal)

// 品項折扣總計
const totalItemDiscount = computed(() => cartStore.itemDiscountTotal)

// 自動折扣金額
const autoDiscount = computed(() => discountStore.autoDiscount)

// 手動折扣金額
const manualDiscount = computed(() => discountStore.manualDiscount)

// 折扣原因
const discountReason = computed(() => discountStore.discountReason)

// 總折扣（品項折扣 + 自動折扣 + 手動折扣）
const totalDiscount = computed(() => {
  return totalItemDiscount.value + autoDiscount.value + manualDiscount.value
})

// 是否有品項折扣
const hasItemDiscount = computed(() => totalItemDiscount.value > 0)

// 是否有自動折扣
const hasAutoDiscount = computed(() => autoDiscount.value > 0)

// 是否有手動折扣
const hasManualDiscount = computed(() => manualDiscount.value > 0)

// 計算自動折扣詳細列表
const autoDiscountDetails = computed(() => {
  const details: Array<{ description: string; amount: number }> = []

  discountStore.rules.forEach(rule => {
    // 計算符合條件的數量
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

    // 計算符合次數和折扣金額
    if (qualifiedQty >= rule.quantity) {
      const times = Math.floor(qualifiedQty / rule.quantity)
      const discountAmount = times * rule.discountAmount
      let description = ''

      // 根據折扣類型生成描述
      if (rule.type === 'item') {
        description = `購買 ${rule.quantity} 串${rule.itemName || '未知品項'}`
      } else if (rule.type === 'category') {
        const categoryName = configStore.categoryNames[rule.category || 'all']
        description = `購買 ${rule.quantity} 串${categoryName}類`
      } else if (rule.type === 'total') {
        description = `購買 ${rule.quantity} 串任何品項`
      } else if (rule.type === 'price' && rule.priceThreshold) {
        description = `購買 ${rule.quantity} 串 ${formatCurrency(rule.priceThreshold)} 的品項`
      }

      // 如果使用多次，顯示次數
      if (times > 1) {
        description += ` x${times}`
      }

      details.push({
        description,
        amount: discountAmount
      })
    }
  })

  return details
})

/**
 * 快速設定手動折扣（累加模式）
 */
const applyQuickDiscount = (amount: number): void => {
  const newDiscount = manualDiscount.value + amount
  discountStore.setManualDiscount(newDiscount, discountReason.value || '手動折扣')
}

/**
 * 套用自訂折扣
 */
const applyCustomDiscount = (): void => {
  const amount = parseInt(customDiscountInput.value)
  if (!isNaN(amount) && amount > 0) {
    discountStore.setManualDiscount(amount, discountReasonInput.value || '手動折扣')
    customDiscountInput.value = ''
    discountReasonInput.value = ''
  }
}

/**
 * 清除手動折扣
 */
const clearManualDiscount = (): void => {
  discountStore.clearManualDiscount()
  customDiscountInput.value = ''
  discountReasonInput.value = ''
}

/**
 * 處理輸入驗證（僅允許數字）
 */
const handleInput = (event: Event): void => {
  const target = event.target as HTMLInputElement
  target.value = target.value.replace(/[^\d]/g, '')
  customDiscountInput.value = target.value
}
</script>

<template>
  <div class="discount-section">
    <!-- 小計（品項折扣後） -->
    <div class="discount-row">
      <span class="label">小計（品項折扣後）</span>
      <span class="amount">{{ formatCurrency(subtotalAfterItemDiscount) }}</span>
    </div>

    <!-- 品項折扣總計 -->
    <div v-if="hasItemDiscount" class="discount-row highlight">
      <span class="label">💰 品項折扣</span>
      <span class="amount discount-value">-{{ formatCurrency(totalItemDiscount) }}</span>
    </div>

    <!-- 自動折扣 -->
    <div v-if="hasAutoDiscount" class="auto-discount-section">
      <div class="discount-row highlight">
        <span class="label">🎁 自動折扣</span>
        <span class="amount discount-value">-{{ formatCurrency(autoDiscount) }}</span>
      </div>
      <!-- 折扣明細 -->
      <div v-for="(detail, index) in autoDiscountDetails" :key="index" class="discount-detail">
        <span class="detail-desc">{{ detail.description }}</span>
        <span class="detail-amount">-{{ formatCurrency(detail.amount) }}</span>
      </div>
    </div>

    <!-- 手動折扣輸入區 -->
    <div class="manual-discount-section">
      <div class="discount-row">
        <span class="label">✏️ 手動折扣</span>
        <span v-if="hasManualDiscount" class="amount discount-value">
          -{{ formatCurrency(manualDiscount) }}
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
        <button
          v-if="hasManualDiscount"
          class="clear-btn"
          v-bind="createTouchHandlers(clearManualDiscount)"
        >
          清除
        </button>
      </div>

      <!-- 自訂折扣輸入 -->
      <div class="custom-discount">
        <input
          v-model="customDiscountInput"
          type="number"
          inputmode="numeric"
          pattern="[0-9]*"
          placeholder="自訂金額"
          class="discount-input"
          @input="handleInput"
        />
        <input
          v-model="discountReasonInput"
          type="text"
          placeholder="折扣原因"
          class="reason-input"
        />
        <button
          class="apply-btn"
          :disabled="!customDiscountInput"
          @click="applyCustomDiscount"
        >
          套用
        </button>
      </div>

      <!-- 折扣原因顯示 -->
      <div v-if="hasManualDiscount && discountReason" class="discount-reason">
        <span class="reason-label">原因：</span>
        <span class="reason-text">{{ discountReason }}</span>
      </div>
    </div>

    <!-- 總折扣 -->
    <div v-if="totalDiscount > 0" class="discount-row total-discount">
      <span class="label">總折扣</span>
      <span class="amount discount-value">-{{ formatCurrency(totalDiscount) }}</span>
    </div>
  </div>
</template>

<style scoped>
.discount-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background-color: var(--gray-light);
  border-radius: 8px;
}

.discount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
}

.discount-row.highlight {
  padding: 8px;
  background-color: #fff5f0;
  border-radius: 4px;
}

.discount-row.total-discount {
  padding-top: 12px;
  border-top: 2px solid var(--primary-color);
  font-weight: 600;
  font-size: 16px;
}

.label {
  color: var(--text-dark);
  font-weight: 500;
}

.amount {
  color: var(--text-dark);
  font-weight: 600;
}

.discount-value {
  color: var(--primary-color);
}

.auto-discount-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.discount-detail {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px 6px 24px;
  font-size: 13px;
  color: #666;
  background-color: #fff;
  border-radius: 4px;
  border-left: 3px solid var(--primary-color);
}

.detail-desc {
  font-weight: 500;
}

.detail-amount {
  color: var(--primary-color);
  font-weight: 600;
}

.manual-discount-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background-color: #fff;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.quick-discounts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.quick-btn,
.clear-btn {
  padding: 8px;
  border: 1px solid var(--primary-color);
  border-radius: 6px;
  background-color: #fff;
  color: var(--primary-color);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.quick-btn:hover {
  background-color: var(--primary-color);
  color: #fff;
}

.quick-btn.pressed {
  transform: scale(0.95);
}

.clear-btn {
  background-color: #e74c3c;
  color: #fff;
  border-color: #e74c3c;
}

.clear-btn:hover {
  background-color: #c0392b;
}

.clear-btn.pressed {
  transform: scale(0.95);
}

.custom-discount {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  gap: 8px;
}

.discount-input,
.reason-input {
  padding: 8px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  -webkit-user-select: text;
  user-select: text;
}

.discount-input::placeholder,
.reason-input::placeholder {
  color: #999;
}

.apply-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  background-color: var(--primary-color);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: none;
}

.apply-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.apply-btn:hover:not(:disabled) {
  background-color: var(--secondary-color);
}

.discount-reason {
  font-size: 13px;
  color: #666;
  padding: 6px 8px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.reason-label {
  font-weight: 500;
}

.reason-text {
  color: var(--text-dark);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .discount-row {
    font-size: 16px;
  }

  .discount-row.total-discount {
    font-size: 18px;
  }

  .quick-btn,
  .clear-btn {
    padding: 10px;
    font-size: 15px;
  }

  .discount-input,
  .reason-input,
  .apply-btn {
    padding: 10px 12px;
    font-size: 15px;
  }
}
</style>
