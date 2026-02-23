/**
 * 庫存管理 Store
 * 管理庫存數量、進貨記錄
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { saveInventory, bulkSaveInventory } from '@/services/database'
import type {
  Inventory,
  RestockRecord,
  LowStockItem,
  InventoryUnit
} from '@/types'

export const useInventoryStore = defineStore('inventory', () => {
  // ===== State =====

  /**
   * 庫存列表（以 itemId 為鍵的 Map）
   */
  const inventoryMap = ref<Record<number, Inventory>>({})

  /**
   * 是否已初始化庫存
   */
  const isInitialized = ref<boolean>(false)

  /**
   * 當前編輯的庫存項
   */
  const currentEditItem = ref<Inventory | null>(null)

  // ===== Getters =====

  /**
   * 取得所有庫存列表（陣列形式）
   */
  const allInventory = computed((): Inventory[] => {
    return Object.values(inventoryMap.value)
  })

  /**
   * 根據品項 ID 取得庫存
   */
  const getInventoryByItemId = computed(() => {
    return (itemId: number): Inventory | undefined => {
      return inventoryMap.value[itemId]
    }
  })

  /**
   * 取得低庫存品項列表
   * 僅返回設定了安全庫存且當前庫存低於安全庫存的品項
   */
  const lowStockItems = computed((): LowStockItem[] => {
    return allInventory.value
      .filter(inv => {
        return inv.safeStock !== undefined && inv.currentStock < inv.safeStock
      })
      .map(inv => ({
        itemId: inv.itemId,
        itemName: inv.itemName,
        currentStock: inv.currentStock,
        safeStock: inv.safeStock!,
        unit: inv.unit,
        difference: inv.safeStock! - inv.currentStock
      }))
      .sort((a, b) => b.difference - a.difference) // 按差異數量排序
  })

  /**
   * 是否有低庫存品項
   */
  const hasLowStock = computed((): boolean => {
    return lowStockItems.value.length > 0
  })

  /**
   * 低庫存品項數量
   */
  const lowStockCount = computed((): number => {
    return lowStockItems.value.length
  })

  // ===== Actions =====

  /**
   * 初始化庫存（批量設定初始庫存）
   * @param items 初始庫存資料陣列
   */
  function initializeInventory(
    items: Array<{
      itemId: number
      itemName: string
      currentStock: number
      unit: InventoryUnit
      safeStock?: number
    }>
  ): void {
    const now = new Date().toISOString()

    items.forEach(item => {
      const inventory: Inventory = {
        itemId: item.itemId,
        itemName: item.itemName,
        currentStock: item.currentStock,
        unit: item.unit,
        safeStock: item.safeStock,
        lastRestockDate: undefined,
        // 新增：定時上下架和每日限量欄位
        availableFrom: undefined,
        availableTo: undefined,
        dailyLimit: undefined,
        dailySold: 0,
        // 時間戳
        createdAt: now,
        updatedAt: now
      }

      inventoryMap.value[item.itemId] = inventory
    })

    isInitialized.value = true
  }

  /**
   * 更新庫存數量（手動調整）
   * @param itemId 品項 ID
   * @param newStock 新的庫存數量
   */
  function updateInventory(itemId: number, newStock: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.currentStock = newStock
    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 增加庫存（進貨）
   * @param itemId 品項 ID
   * @param quantity 進貨數量
   */
  function increaseStock(itemId: number, quantity: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.currentStock += quantity

    // 更新最後進貨日期（YYYY-MM-DD 格式）
    const today = new Date()
    inventory.lastRestockDate = today.toISOString().split('T')[0]

    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 減少庫存（銷售扣減，Phase 2 使用）
   * @param itemId 品項 ID
   * @param quantity 扣減數量
   */
  function decreaseStock(itemId: number, quantity: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    // 防止庫存為負數
    inventory.currentStock = Math.max(0, inventory.currentStock - quantity)
    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 直接設定庫存數量（用於盤點）
   * @param itemId 品項 ID
   * @param quantity 新的庫存數量
   */
  function setStock(itemId: number, quantity: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`品項 ID ${itemId} 不存在於庫存中`)
      return
    }

    // 更新庫存數量
    inventory.currentStock = quantity
    inventory.updatedAt = new Date().toISOString()

    // 同步到 IndexedDB
    saveInventory(inventory)
  }

  /**
   * 設定安全庫存量（Phase 3 使用）
   * @param itemId 品項 ID
   * @param safeStock 安全庫存量
   */
  function setSafeStock(itemId: number, safeStock: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.safeStock = safeStock
    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 更新庫存物件（用於編輯 Modal）
   * @param inventory 完整的庫存物件
   */
  function updateInventoryObject(inventory: Inventory): void {
    inventoryMap.value[inventory.itemId] = inventory
  }

  /**
   * 累加今日已售數量（結帳時調用）
   * @param itemId 品項 ID
   * @param quantity 銷售數量
   */
  function increaseDailySold(itemId: number, quantity: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.dailySold += quantity
    inventory.updatedAt = new Date().toISOString()

    // 同步到 IndexedDB
    saveInventory(inventory)
  }

  /**
   * 重置所有品項的今日已售數量（每日手動重置）
   */
  async function resetAllDailySold(): Promise<void> {
    const inventoryList = Object.values(inventoryMap.value)
    const now = new Date().toISOString()

    inventoryList.forEach(inventory => {
      inventory.dailySold = 0
      inventory.updatedAt = now
    })

    // 批量同步到 IndexedDB
    await bulkSaveInventory(inventoryList)
  }

  /**
   * 重置單一品項的今日已售數量
   * @param itemId 品項 ID
   */
  function resetDailySold(itemId: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.dailySold = 0
    inventory.updatedAt = new Date().toISOString()

    // 同步到 IndexedDB
    saveInventory(inventory)
  }

  /**
   * 設定當前編輯的庫存項
   */
  function setCurrentEditItem(inventory: Inventory | null): void {
    currentEditItem.value = inventory
  }

  /**
   * 清除所有庫存資料（測試用）
   */
  function clearAllInventory(): void {
    inventoryMap.value = {}
    isInitialized.value = false
    currentEditItem.value = null
  }

  /**
   * 重置庫存狀態（開發用）
   */
  function resetInventoryState(): void {
    clearAllInventory()
  }

  return {
    // State
    inventoryMap,
    isInitialized,
    currentEditItem,

    // Getters
    allInventory,
    getInventoryByItemId,
    lowStockItems,
    hasLowStock,
    lowStockCount,

    // Actions
    initializeInventory,
    updateInventory,
    increaseStock,
    decreaseStock,
    setStock,
    setSafeStock,
    updateInventoryObject,
    increaseDailySold,
    resetAllDailySold,
    resetDailySold,
    setCurrentEditItem,
    clearAllInventory,
    resetInventoryState
  }
}, {
  // 持久化配置
  persist: {
    key: 'hangrou_pos_inventory',
    storage: localStorage
  }
})
