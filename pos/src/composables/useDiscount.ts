/**
 * 折扣計算 Composable
 * 提供折扣相關的計算和邏輯
 */

import { computed } from 'vue'
import { useCartStore, useDiscountStore } from '@/stores'
import { calculateFinalTotal } from '@/utils/calculations'
import type { DiscountRule } from '@/types'

/**
 * 使用折扣計算
 */
export function useDiscount() {
  const cartStore = useCartStore()
  const discountStore = useDiscountStore()

  /**
   * 自動折扣金額
   */
  const autoDiscount = computed(() => discountStore.autoDiscount)

  /**
   * 手動折扣金額
   */
  const manualDiscount = computed(() => discountStore.manualDiscount)

  /**
   * 總折扣金額（自動折扣 + 手動折扣，不含品項折扣）
   */
  const totalDiscount = computed(() => discountStore.totalDiscount)

  /**
   * 品項折扣總額
   */
  const itemDiscountTotal = computed(() => cartStore.itemDiscountTotal)

  /**
   * 折扣規則列表
   */
  const rules = computed(() => discountStore.rules)

  /**
   * 所有折扣總額（品項折扣 + 自動折扣 + 手動折扣）
   */
  const allDiscountsTotal = computed(() => {
    return itemDiscountTotal.value + totalDiscount.value
  })

  /**
   * 最終金額（小計 - 自動折扣 - 手動折扣）
   */
  const finalTotal = computed(() => {
    return calculateFinalTotal(
      cartStore.subtotal,
      autoDiscount.value,
      manualDiscount.value
    )
  })

  /**
   * 設定手動折扣
   */
  function setManualDiscount(amount: number, reason: string = ''): void {
    discountStore.setManualDiscount(amount, reason)
  }

  /**
   * 清除手動折扣
   */
  function clearManualDiscount(): void {
    discountStore.clearManualDiscount()
  }

  /**
   * 新增折扣規則
   */
  function addRule(rule: Omit<DiscountRule, 'id'>): void {
    discountStore.addRule(rule)
  }

  /**
   * 更新折扣規則
   */
  function updateRule(id: number, updates: Partial<DiscountRule>): void {
    discountStore.updateRule(id, updates)
  }

  /**
   * 刪除折扣規則
   */
  function deleteRule(id: number): void {
    discountStore.deleteRule(id)
  }

  /**
   * 取得指定規則的折扣金額
   */
  function getRuleDiscount(ruleId: number): number {
    return discountStore.getRuleDiscount(ruleId)
  }

  /**
   * 檢查購物車是否符合指定折扣規則
   */
  function checkRuleQualified(rule: DiscountRule): boolean {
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
    }

    return qualifiedQty >= rule.quantity
  }

  /**
   * 取得所有符合條件的折扣規則
   */
  function getQualifiedRules(): DiscountRule[] {
    return discountStore.rules.filter(rule => checkRuleQualified(rule))
  }

  /**
   * 計算折扣百分比
   */
  function getDiscountPercentage(): number {
    if (cartStore.originalTotal === 0) return 0
    return (allDiscountsTotal.value / cartStore.originalTotal) * 100
  }

  return {
    // Computed
    autoDiscount,
    manualDiscount,
    totalDiscount,
    itemDiscountTotal,
    allDiscountsTotal,
    finalTotal,
    rules,

    // Methods
    setManualDiscount,
    clearManualDiscount,
    addRule,
    updateRule,
    deleteRule,
    getRuleDiscount,
    checkRuleQualified,
    getQualifiedRules,
    getDiscountPercentage
  }
}
