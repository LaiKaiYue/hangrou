<!--
  結帳 Modal
  整合訂單摘要、折扣區塊、付款輸入、找零顯示
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCartStore, useDiscountStore, useUiStore, useBusinessStore, useConfigStore } from '@/stores'
import { useOrderNumber, useTouch } from '@/composables'
import { usePrinter } from '@/composables/usePrinter'
import { usePrinterStore } from '@/stores/printer'
import { showDialog, showToast } from 'vant'
import { formatCurrency } from '@/utils/formatters'
import { processOrderStockDeduction } from '@/services/InventoryService'
import BaseModal from '@/components/common/BaseModal.vue'
import {
  OrderSummary,
  DiscountSection,
  PaymentInput,
  ChangeDisplay
} from '@/components/checkout'
import type { Order, OrderDiscountDetail } from '@/types'

const cartStore = useCartStore()
const discountStore = useDiscountStore()
const uiStore = useUiStore()
const businessStore = useBusinessStore()
const configStore = useConfigStore()
const { generateNextOrderNumber } = useOrderNumber()
const { createTouchHandlers } = useTouch()
const { printReceipt } = usePrinter()
const printerStore = usePrinterStore()

// 實收金額
const receivedAmount = ref<number>(0)

// 計算金額
const subtotal = computed(() => cartStore.subtotal)
const totalItemDiscount = computed(() => cartStore.itemDiscountTotal)
const autoDiscount = computed(() => discountStore.autoDiscount)
const manualDiscount = computed(() => discountStore.manualDiscount)

// 總折扣（品項折扣 + 自動折扣 + 手動折扣）
const totalDiscount = computed(() => {
  return totalItemDiscount.value + autoDiscount.value + manualDiscount.value
})

// 應收總計（小計 - 所有折扣）
const finalTotal = computed(() => {
  return Math.max(0, subtotal.value - totalDiscount.value)
})

// 找零
const changeAmount = computed(() => {
  return receivedAmount.value - finalTotal.value
})

// 是否可以完成付款
const canComplete = computed(() => {
  return receivedAmount.value >= finalTotal.value && receivedAmount.value > 0
})

// 下一個訂單編號
const nextOrderNumber = computed(() => {
  return generateNextOrderNumber()
})

/**
 * 關閉 Modal
 */
const closeModal = (): void => {
  uiStore.closeCheckoutModal()
  // 重置輸入
  receivedAmount.value = 0
}

/**
 * 完成付款
 */
const completePayment = async (): Promise<void> => {
  if (!canComplete.value) {
    showToast('付款金額不足')
    return
  }

  if (cartStore.items.length === 0) {
    showToast('購物車是空的')
    return
  }

  // 轉換購物車品項為訂單品項（添加 finalPrice）
  const orderItems = cartStore.items.map(item => ({
    ...item,
    finalPrice: (item.menuItem.price * item.qty - (item.itemDiscount || 0)) / item.qty
  }))

  // 生成折扣明細
  const discountDetails: OrderDiscountDetail[] = []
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

      discountDetails.push({
        ruleId: rule.id,
        description,
        amount: discountAmount
      })
    }
  })

  // 構建訂單對象
  const order: Order = {
    orderNumber: nextOrderNumber.value,
    items: orderItems,
    subtotal: subtotal.value,
    itemDiscountTotal: totalItemDiscount.value,
    autoDiscount: autoDiscount.value,
    discountDetails,
    manualDiscount: manualDiscount.value,
    totalDiscount: totalDiscount.value,
    total: finalTotal.value,
    paidAmount: receivedAmount.value,
    change: changeAmount.value,
    timestamp: new Date().toISOString(),
    businessDate: businessStore.businessDate
  }

  // 添加訂單到統計
  businessStore.addOrder(order)

  // 【Phase 2 新增】自動扣減庫存
  try {
    await processOrderStockDeduction(order)
  } catch (error) {
    console.error('庫存扣減失敗：', error)
    showToast('訂單已完成，但庫存扣減失敗，請檢查庫存日誌')
    // 不中斷結帳流程
  }

  // 增加訂單計數
  cartStore.incrementOrderCount()

  // 自動列印（如果啟用）
  if (printerStore.settings.autoPrint) {
    try {
      await printReceipt(order)
      showToast('結帳完成！收據已列印')
    } catch (error) {
      // 列印失敗不阻擋結帳
      console.error('列印失敗：', error)
      showDialog({
        title: '列印失敗',
        message: '訂單已完成結帳，但列印失敗。您可以稍後在「訂單明細」中重新列印。',
        confirmButtonText: '知道了'
      })
    }
  } else {
    showToast('結帳完成！')
  }

  // 清空購物車
  cartStore.clearCart()

  // 清除手動折扣
  discountStore.clearManualDiscount()

  // 關閉彈窗
  closeModal()
}
</script>

<template>
  <BaseModal
    :show="uiStore.checkoutModalOpen"
    title="結帳"
    width="800px"
    @close="closeModal"
  >
    <div class="checkout-modal">
      <!-- 訂單編號 -->
      <div class="order-number-section">
        <span class="order-label">訂單編號</span>
        <span class="order-number">{{ nextOrderNumber }}</span>
      </div>

      <!-- 訂單摘要 -->
      <OrderSummary />

      <!-- 折扣區塊 -->
      <DiscountSection />

      <!-- 應收總計 -->
      <div class="final-total-section">
        <span class="total-label">應收總計</span>
        <span class="total-amount">{{ formatCurrency(finalTotal) }}</span>
      </div>

      <!-- 付款輸入 -->
      <PaymentInput
        v-model="receivedAmount"
        :total="finalTotal"
      />

      <!-- 找零顯示 -->
      <ChangeDisplay
        :received-amount="receivedAmount"
        :total-amount="finalTotal"
      />
    </div>

    <!-- Footer 按鈕 -->
    <template #footer>
      <div class="modal-actions">
        <button
          class="cancel-btn"
          v-bind="createTouchHandlers(closeModal)"
        >
          取消
        </button>
        <button
          class="confirm-btn"
          :disabled="!canComplete"
          v-bind="createTouchHandlers(completePayment)"
        >
          完成付款
        </button>
      </div>
    </template>

    <!-- 列印進度 Overlay -->
    <van-overlay :show="printerStore.status === 'printing'">
      <div class="printing-overlay">
        <van-loading size="48px" vertical>正在列印收據...</van-loading>
      </div>
    </van-overlay>
  </BaseModal>
</template>

<style scoped>
.checkout-modal {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 訂單編號 */
.order-number-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: var(--gray-light);
  border-radius: 8px;
  border-left: 4px solid var(--primary-color);
}

.order-label {
  font-size: 15px;
  font-weight: 500;
  color: #666;
}

.order-number {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color);
  font-family: 'Courier New', monospace;
}

/* 應收總計 */
.final-total-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

.total-label {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
}

.total-amount {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
}

/* Footer 按鈕 */
.modal-actions {
  display: flex;
  gap: 12px;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 16px 0;
  border: none;
  border-radius: 8px;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #666;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
}

.confirm-btn {
  background-color: var(--primary-color);
  color: #fff;
}

.confirm-btn:hover:not(:disabled) {
  background-color: var(--secondary-color);
}

.confirm-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.cancel-btn.pressed,
.confirm-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .checkout-modal {
    gap: 24px;
  }

  .order-number-section {
    padding: 14px 18px;
  }

  .order-label {
    font-size: 16px;
  }

  .order-number {
    font-size: 22px;
  }

  .final-total-section {
    padding: 20px;
  }

  .total-label {
    font-size: 22px;
  }

  .total-amount {
    font-size: 36px;
  }

  .modal-actions button {
    padding: 18px 0;
    font-size: 18px;
  }
}

/* 列印進度 Overlay */
.printing-overlay {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
</style>
