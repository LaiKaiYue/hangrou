/**
 * 折扣 Store
 * 管理手動折扣和折扣規則
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DiscountRule } from '@/types'
import { calculateAutoDiscount } from '@/utils/calculations'
import { useCartStore } from './cart'

export const useDiscountStore = defineStore('discount', () => {
  // ===== State =====

  /**
   * 當前手動折扣金額
   */
  const manualDiscount = ref<number>(0)

  /**
   * 折扣原因
   */
  const discountReason = ref<string>('')

  /**
   * 折扣規則列表
   */
  const rules = ref<DiscountRule[]>([
    {
      id: 1,
      type: 'item',
      itemId: 12,
      itemName: '烤香菇',
      quantity: 3,
      discountAmount: 5
    }
  ])

  /**
   * 正在編輯的規則 ID
   */
  const editingId = ref<number | null>(null)

  // ===== Getters =====

  /**
   * 計算自動折扣（根據折扣規則和購物車內容）
   */
  const autoDiscount = computed(() => {
    const cartStore = useCartStore()
    return calculateAutoDiscount(cartStore.items, rules.value)
  })

  /**
   * 總折扣（自動折扣 + 手動折扣）
   */
  const totalDiscount = computed(() => {
    return autoDiscount.value + manualDiscount.value
  })

  /**
   * 根據 ID 取得折扣規則
   */
  const getRuleById = computed(() => {
    return (id: number): DiscountRule | undefined => {
      return rules.value.find(rule => rule.id === id)
    }
  })

  // ===== Actions =====

  /**
   * 設定手動折扣
   */
  function setManualDiscount(amount: number, reason: string = ''): void {
    manualDiscount.value = Math.max(0, amount)
    discountReason.value = reason
  }

  /**
   * 清除手動折扣
   */
  function clearManualDiscount(): void {
    manualDiscount.value = 0
    discountReason.value = ''
  }

  /**
   * 新增折扣規則
   */
  function addRule(rule: Omit<DiscountRule, 'id'>): void {
    const maxId = Math.max(...rules.value.map(r => r.id), 0)
    rules.value.push({
      ...rule,
      id: maxId + 1
    })
  }

  /**
   * 更新折扣規則
   */
  function updateRule(id: number, updates: Partial<DiscountRule>): void {
    const index = rules.value.findIndex(r => r.id === id)
    if (index !== -1) {
      rules.value[index] = { ...rules.value[index], ...updates }
    }
  }

  /**
   * 刪除折扣規則
   */
  function deleteRule(id: number): void {
    const index = rules.value.findIndex(r => r.id === id)
    if (index !== -1) {
      rules.value.splice(index, 1)
    }
  }

  /**
   * 設定正在編輯的規則
   */
  function setEditingRule(id: number | null): void {
    editingId.value = id
  }

  /**
   * 清除所有折扣規則
   */
  function clearAllRules(): void {
    rules.value = []
  }

  /**
   * 取得指定規則的折扣金額（根據購物車內容）
   */
  function getRuleDiscount(ruleId: number): number {
    const rule = getRuleById.value(ruleId)
    if (!rule) return 0

    const cartStore = useCartStore()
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
      // 依價格折扣：計算符合價格門檻的品項數量
      qualifiedQty = cartStore.items
        .filter(item => item.menuItem.price === rule.priceThreshold)
        .reduce((sum, item) => sum + item.qty, 0)
    }

    if (qualifiedQty >= rule.quantity) {
      const times = Math.floor(qualifiedQty / rule.quantity)
      return times * rule.discountAmount
    }

    return 0
  }

  return {
    // State
    manualDiscount,
    discountReason,
    rules,
    editingId,

    // Getters
    autoDiscount,
    totalDiscount,
    getRuleById,

    // Actions
    setManualDiscount,
    clearManualDiscount,
    addRule,
    updateRule,
    deleteRule,
    setEditingRule,
    clearAllRules,
    getRuleDiscount
  }
}, {
  // 持久化配置
  persist: {
    key: 'hangrou_pos_discount',
    storage: localStorage
  }
})
