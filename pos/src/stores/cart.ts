/**
 * 購物車 Store
 * 管理購物車品項、分類切換、訂單計數
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem, MenuCategory } from '@/types'
import {
  calculateSubtotal,
  calculateCartItemCount,
  calculateItemOriginalTotal,
  calculateItemTotal,
  calculateItemDiscountTotal
} from '@/utils/calculations'

export const useCartStore = defineStore('cart', () => {
  // ===== State =====

  /**
   * 購物車品項列表
   */
  const items = ref<CartItem[]>([])

  /**
   * 當前選中的分類
   */
  const currentCategory = ref<MenuCategory>('all')

  /**
   * 訂單計數器（用於生成訂單編號）
   */
  const orderCount = ref<number>(1)

  // ===== Getters =====

  /**
   * 購物車品項總數量
   */
  const itemCount = computed(() => calculateCartItemCount(items.value))

  /**
   * 購物車是否為空
   */
  const isEmpty = computed(() => items.value.length === 0)

  /**
   * 購物車小計（扣除品項折扣後的金額）
   */
  const subtotal = computed(() => calculateSubtotal(items.value))

  /**
   * 購物車原價總額（未扣除任何折扣）
   */
  const originalTotal = computed(() => {
    return items.value.reduce((total, item) => total + calculateItemOriginalTotal(item), 0)
  })

  /**
   * 品項折扣總額
   */
  const itemDiscountTotal = computed(() => calculateItemDiscountTotal(items.value))

  // ===== Actions =====

  /**
   * 新增品項到購物車
   */
  function addItem(item: CartItem): void {
    items.value.push(item)
  }

  /**
   * 從購物車移除品項
   */
  function removeItem(index: number): void {
    if (index >= 0 && index < items.value.length) {
      items.value.splice(index, 1)
    }
  }

  /**
   * 更新購物車品項
   */
  function updateItem(index: number, updates: Partial<CartItem>): void {
    if (index >= 0 && index < items.value.length) {
      items.value[index] = { ...items.value[index], ...updates }
    }
  }

  /**
   * 更新品項數量
   */
  function updateItemQuantity(index: number, qty: number): void {
    if (index >= 0 && index < items.value.length && qty > 0) {
      items.value[index].qty = qty
    }
  }

  /**
   * 更新品項折扣
   */
  function updateItemDiscount(index: number, discount: number): void {
    if (index >= 0 && index < items.value.length) {
      items.value[index].itemDiscount = discount
    }
  }

  /**
   * 清空購物車
   */
  function clearCart(): void {
    items.value = []
  }

  /**
   * 切換分類
   */
  function setCategory(category: MenuCategory): void {
    currentCategory.value = category
  }

  /**
   * 遞增訂單計數器
   */
  function incrementOrderCount(): void {
    orderCount.value++
  }

  /**
   * 重置訂單計數器（新的營業日）
   */
  function resetOrderCount(): void {
    orderCount.value = 1
  }

  /**
   * 取得品項小計（品項折扣後）
   */
  function getItemSubtotal(index: number): number {
    if (index >= 0 && index < items.value.length) {
      return calculateItemTotal(items.value[index])
    }
    return 0
  }

  /**
   * 取得品項原價總額
   */
  function getItemOriginalTotal(index: number): number {
    if (index >= 0 && index < items.value.length) {
      return calculateItemOriginalTotal(items.value[index])
    }
    return 0
  }

  return {
    // State
    items,
    currentCategory,
    orderCount,

    // Getters
    itemCount,
    isEmpty,
    subtotal,
    originalTotal,
    itemDiscountTotal,

    // Actions
    addItem,
    removeItem,
    updateItem,
    updateItemQuantity,
    updateItemDiscount,
    clearCart,
    setCategory,
    incrementOrderCount,
    resetOrderCount,
    getItemSubtotal,
    getItemOriginalTotal
  }
}, {
  // 持久化配置
  persist: {
    key: 'hangrou_pos_cart',
    storage: localStorage
  }
})
