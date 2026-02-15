/**
 * 訂單編號生成 Composable
 * 提供訂單編號生成和管理功能
 */

import { computed } from 'vue'
import { useCartStore, useBusinessStore, useConfigStore } from '@/stores'
import { formatOrderNumber, formatCurrency } from '@/utils/formatters'
import { isValidOrderNumber } from '@/utils/validators'
import type { Order, OrderItem, OrderDiscountDetail, DiscountRule } from '@/types'

/**
 * 生成折扣規則描述
 */
function generateRuleDescription(rule: DiscountRule, configStore: ReturnType<typeof useConfigStore>): string {
  let target = ''

  if (rule.type === 'item') {
    target = rule.itemName || '未知品項'
  } else if (rule.type === 'category') {
    const categoryName = rule.category ? configStore.categoryNames[rule.category] : rule.category
    target = `${categoryName}類`
  } else if (rule.type === 'total') {
    target = '任何品項'
  } else if (rule.type === 'price' && rule.priceThreshold) {
    target = `${formatCurrency(rule.priceThreshold)} 的品項`
  }

  return `購買 ${rule.quantity} 串${target}`
}

/**
 * 使用訂單編號
 */
export function useOrderNumber() {
  const cartStore = useCartStore()
  const businessStore = useBusinessStore()

  /**
   * 當前營業日期
   */
  const businessDate = computed(() => businessStore.businessDate)

  /**
   * 當前訂單計數
   */
  const orderCount = computed(() => cartStore.orderCount)

  /**
   * 生成下一個訂單編號
   */
  function generateNextOrderNumber(): string {
    return formatOrderNumber(businessDate.value, orderCount.value + 1)
  }

  /**
   * 驗證訂單編號格式
   */
  function validateOrderNumber(orderNumber: string): boolean {
    return isValidOrderNumber(orderNumber)
  }

  /**
   * 從訂單編號解析日期和序號
   */
  function parseOrderNumber(orderNumber: string): { date: string; sequence: number } | null {
    if (!validateOrderNumber(orderNumber)) {
      return null
    }

    // 移除前綴 '#'
    const numberPart = orderNumber.slice(1)

    // 解析日期部分（前8位：YYYYMMDD）
    const dateStr = numberPart.slice(0, 8)
    const year = dateStr.slice(0, 4)
    const month = dateStr.slice(4, 6)
    const day = dateStr.slice(6, 8)
    const date = `${year}-${month}-${day}`

    // 解析序號部分（後3位）
    const sequence = parseInt(numberPart.slice(8), 10)

    return { date, sequence }
  }

  /**
   * 創建訂單物件
   */
  function createOrder(
    paidAmount: number,
    manualDiscount: number = 0
  ): Order {
    const orderNumber = generateNextOrderNumber()
    const timestamp = new Date().toISOString()
    const configStore = useConfigStore()

    // 計算金額
    const subtotal = cartStore.subtotal
    const itemDiscountTotal = cartStore.itemDiscountTotal
    const { autoDiscount, rules, getRuleDiscount } = useDiscount()
    const total = subtotal - autoDiscount.value - manualDiscount
    const change = Math.max(0, paidAmount - total)

    // 轉換購物車品項為訂單品項
    const orderItems: OrderItem[] = cartStore.items.map(item => ({
      ...item,
      finalPrice: (item.menuItem.price * item.qty - (item.itemDiscount || 0)) / item.qty
    }))

    // 生成折扣明細
    const discountDetails: OrderDiscountDetail[] = []
    rules.value.forEach(rule => {
      const discountAmount = getRuleDiscount(rule.id)
      if (discountAmount > 0) {
        discountDetails.push({
          ruleId: rule.id,
          description: generateRuleDescription(rule, configStore),
          amount: discountAmount
        })
      }
    })

    const order: Order = {
      orderNumber,
      items: orderItems,
      subtotal,
      itemDiscountTotal,
      autoDiscount: autoDiscount.value,
      discountDetails,
      manualDiscount,
      totalDiscount: autoDiscount.value + manualDiscount,
      total,
      paidAmount,
      change,
      timestamp,
      businessDate: businessDate.value
    }

    return order
  }

  /**
   * 完成訂單（遞增計數器）
   */
  function completeOrder(): void {
    cartStore.incrementOrderCount()
  }

  /**
   * 重置訂單計數器（新的營業日）
   */
  function resetOrderCount(): void {
    cartStore.resetOrderCount()
  }

  return {
    // Computed
    businessDate,
    orderCount,

    // Methods
    generateNextOrderNumber,
    validateOrderNumber,
    parseOrderNumber,
    createOrder,
    completeOrder,
    resetOrderCount
  }
}

// 導入 useDiscount（避免循環依賴，在函數內部導入）
import { useDiscount } from './useDiscount'
