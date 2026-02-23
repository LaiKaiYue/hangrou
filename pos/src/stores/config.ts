/**
 * 配置 Store
 * 管理菜單品項、分類名稱、折扣類型等靜態配置
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MenuItem, CategoryNames } from '@/types'
import { DEFAULT_CATEGORY_NAMES, DISCOUNT_TYPE_INFO } from '@/utils/constants'
import { getAllMenuItems, updateMenuItem as dbUpdateMenuItem } from '@/services/database'

export const useConfigStore = defineStore('config', () => {
  // ===== State =====

  /**
   * 菜單品項列表（從 IndexedDB 載入）
   */
  const menuItems = ref<MenuItem[]>([])

  /**
   * 分類名稱映射
   */
  const categoryNames = ref<CategoryNames>({ ...DEFAULT_CATEGORY_NAMES })

  /**
   * 折扣類型資訊
   */
  const discountTypes = ref({ ...DISCOUNT_TYPE_INFO })

  // ===== Getters =====

  /**
   * 根據 ID 取得菜單品項
   */
  const getMenuItemById = computed(() => {
    return (id: number): MenuItem | undefined => {
      return menuItems.value.find(item => item.id === id)
    }
  })

  /**
   * 根據分類取得菜單品項
   */
  const getMenuItemsByCategory = computed(() => {
    return (category: string): MenuItem[] => {
      if (category === 'all') {
        return menuItems.value
      }
      return menuItems.value.filter(item => item.category === category)
    }
  })

  /**
   * 取得所有分類列表
   */
  const categories = computed(() => {
    return Object.keys(categoryNames.value) as Array<keyof CategoryNames>
  })

  /**
   * 判斷品項是否為飲料
   */
  const isDrinkItem = computed(() => {
    return (itemId: number): boolean => {
      const item = getMenuItemById.value(itemId)
      return item?.category === 'drink'
    }
  })

  /**
   * 判斷飲料是否為啤酒（啤酒不顯示甜度）
   */
  const isBeerItem = computed(() => {
    return (itemId: number): boolean => {
      const item = getMenuItemById.value(itemId)
      return item?.name === '啤酒'
    }
  })

  // ===== Actions =====

  /**
   * 從 IndexedDB 載入菜單品項（僅載入啟用的品項）
   */
  async function loadMenuItems(): Promise<void> {
    try {
      const allItems = await getAllMenuItems()
      // 僅顯示啟用的品項，並按 sortOrder 排序
      menuItems.value = allItems
        .filter(item => item.active)
        .sort((a, b) => (a.sortOrder || a.id) - (b.sortOrder || b.id))
    } catch (error) {
      console.error('載入菜單失敗：', error)
      throw error
    }
  }

  /**
   * 啟用/停用菜單品項（軟刪除）
   */
  async function toggleMenuItem(id: number, active: boolean): Promise<void> {
    try {
      await dbUpdateMenuItem(id, { active })
      // 重新載入菜單
      await loadMenuItems()
    } catch (error) {
      console.error('切換品項狀態失敗：', error)
      throw error
    }
  }

  /**
   * 重新載入單一品項（用於更新價格等資訊）
   */
  async function refreshMenuItem(id: number): Promise<void> {
    try {
      await loadMenuItems()
    } catch (error) {
      console.error('重新載入品項失敗：', error)
      throw error
    }
  }

  /**
   * @deprecated 請使用 MenuService.addMenuItem() 替代
   * 新增菜單品項
   */
  function addMenuItem(item: Omit<MenuItem, 'id'>): void {
    console.warn('addMenuItem() 已棄用，請使用 MenuService.addMenuItem()')
    const maxId = Math.max(...menuItems.value.map(i => i.id), 0)
    menuItems.value.push({
      ...item,
      id: maxId + 1
    })
  }

  /**
   * @deprecated 請使用 MenuService.updateMenuItem() 替代
   * 更新菜單品項
   */
  function updateMenuItem(id: number, updates: Partial<MenuItem>): void {
    console.warn('updateMenuItem() 已棄用，請使用 MenuService.updateMenuItem()')
    const index = menuItems.value.findIndex(item => item.id === id)
    if (index !== -1) {
      menuItems.value[index] = { ...menuItems.value[index], ...updates }
    }
  }

  /**
   * @deprecated 請使用 toggleMenuItem() 或 MenuService 替代
   * 刪除菜單品項
   */
  function deleteMenuItem(id: number): void {
    console.warn('deleteMenuItem() 已棄用，請使用 toggleMenuItem() 進行軟刪除')
    const index = menuItems.value.findIndex(item => item.id === id)
    if (index !== -1) {
      menuItems.value.splice(index, 1)
    }
  }

  /**
   * 更新分類名稱
   */
  function updateCategoryName(category: keyof CategoryNames, name: string): void {
    categoryNames.value[category] = name
  }

  return {
    // State
    menuItems,
    categoryNames,
    discountTypes,

    // Getters
    getMenuItemById,
    getMenuItemsByCategory,
    categories,
    isDrinkItem,
    isBeerItem,

    // Actions
    loadMenuItems,
    toggleMenuItem,
    refreshMenuItem,
    addMenuItem, // @deprecated
    updateMenuItem, // @deprecated
    deleteMenuItem, // @deprecated
    updateCategoryName
  }
})
