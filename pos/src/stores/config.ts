/**
 * 配置 Store
 * 管理菜單品項、分類名稱、折扣類型等靜態配置
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MenuItem, CategoryNames } from '@/types'
import { DEFAULT_CATEGORY_NAMES, DISCOUNT_TYPE_INFO } from '@/utils/constants'

export const useConfigStore = defineStore('config', () => {
  // ===== State =====

  /**
   * 菜單品項列表
   */
  const menuItems = ref<MenuItem[]>([
    { id: 1, name: '牛五花', category: 'beef', price: 120, icon: '🥩', desc: '澳洲進口牛五花' },
    { id: 2, name: '牛小排', category: 'beef', price: 150, icon: '🥩', desc: '厚切牛小排' },
    { id: 3, name: '牛舌', category: 'beef', price: 130, icon: '👅', desc: '鹽烤牛舌' },
    { id: 4, name: '豬肋排', category: 'pork', price: 80, icon: '🍖', desc: '醃製豬肋排' },
    { id: 5, name: '培根捲', category: 'pork', price: 50, icon: '🥓', desc: '培根捲蘆筍' },
    { id: 6, name: '香腸', category: 'pork', price: 40, icon: '🌭', desc: '台式香腸' },
    { id: 7, name: '雞肉串', category: 'chicken', price: 50, icon: '🍢', desc: '新鮮雞腿肉' },
    { id: 8, name: '雞翅', category: 'chicken', price: 60, icon: '🍗', desc: '鹽烤雞翅' },
    { id: 9, name: '烤玉米', category: 'vegetable', price: 40, icon: '🌽', desc: '碳烤玉米' },
    { id: 10, name: '烤青椒', category: 'vegetable', price: 30, icon: '🫑', desc: '青椒塞肉' },
    { id: 11, name: '串燒組合', category: 'skewer', price: 100, icon: '🍢', desc: '綜合串燒' },
    { id: 12, name: '烤香菇', category: 'vegetable', price: 35, icon: '🍄', desc: '碳烤香菇' },
    { id: 13, name: '可樂', category: 'drink', price: 30, icon: '🥤', desc: '可口可樂' },
    { id: 14, name: '啤酒', category: 'drink', price: 60, icon: '🍺', desc: '台灣啤酒' }
  ])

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
   * 新增菜單品項
   */
  function addMenuItem(item: Omit<MenuItem, 'id'>): void {
    const maxId = Math.max(...menuItems.value.map(i => i.id), 0)
    menuItems.value.push({
      ...item,
      id: maxId + 1
    })
  }

  /**
   * 更新菜單品項
   */
  function updateMenuItem(id: number, updates: Partial<MenuItem>): void {
    const index = menuItems.value.findIndex(item => item.id === id)
    if (index !== -1) {
      menuItems.value[index] = { ...menuItems.value[index], ...updates }
    }
  }

  /**
   * 刪除菜單品項
   */
  function deleteMenuItem(id: number): void {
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
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateCategoryName
  }
})
