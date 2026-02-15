/**
 * 規格選擇 Store
 * 管理品項規格選擇（辣度、蔥蒜醬、飲料規格、客製化等）
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  MenuItem,
  SpicyLevel,
  CustomOption,
  DrinkTemperature,
  IceLevel,
  SugarLevel
} from '@/types'

export const useSpecStore = defineStore('spec', () => {
  // ===== State =====

  /**
   * 當前選擇的品項
   */
  const currentItem = ref<MenuItem | null>(null)

  /**
   * 數量
   */
  const qty = ref<number>(1)

  /**
   * 辣度
   */
  const spicy = ref<SpicyLevel>('不辣')

  /**
   * 蔥
   */
  const onion = ref<CustomOption>('')

  /**
   * 蒜
   */
  const garlic = ref<CustomOption>('')

  /**
   * 醬
   */
  const sauce = ref<CustomOption>('')

  /**
   * 客製化標籤（自訂備註）
   */
  const custom = ref<string[]>([])

  /**
   * 飲料溫度
   */
  const drinkTemp = ref<DrinkTemperature>('冰')

  /**
   * 冰塊等級
   */
  const iceLevel = ref<IceLevel>('正常冰')

  /**
   * 甜度等級
   */
  const sugarLevel = ref<SugarLevel>('全糖')

  /**
   * 當前品項折扣
   */
  const itemDiscount = ref<number>(0)

  // ===== Actions =====

  /**
   * 設定當前品項
   */
  function setCurrentItem(item: MenuItem | null): void {
    currentItem.value = item
  }

  /**
   * 設定數量
   */
  function setQuantity(value: number): void {
    if (value > 0) {
      qty.value = value
    }
  }

  /**
   * 增加數量
   */
  function incrementQuantity(): void {
    qty.value++
  }

  /**
   * 減少數量
   */
  function decrementQuantity(): void {
    if (qty.value > 1) {
      qty.value--
    }
  }

  /**
   * 設定辣度
   */
  function setSpicy(level: SpicyLevel): void {
    spicy.value = level
  }

  /**
   * 設定蔥
   */
  function setOnion(option: CustomOption): void {
    onion.value = option
  }

  /**
   * 設定蒜
   */
  function setGarlic(option: CustomOption): void {
    garlic.value = option
  }

  /**
   * 設定醬
   */
  function setSauce(option: CustomOption): void {
    sauce.value = option
  }

  /**
   * 新增客製化標籤
   */
  function addCustomTag(tag: string): void {
    if (tag && !custom.value.includes(tag)) {
      custom.value.push(tag)
    }
  }

  /**
   * 移除客製化標籤
   */
  function removeCustomTag(index: number): void {
    if (index >= 0 && index < custom.value.length) {
      custom.value.splice(index, 1)
    }
  }

  /**
   * 設定飲料溫度
   */
  function setDrinkTemperature(temp: DrinkTemperature): void {
    drinkTemp.value = temp
    // 如果選擇熱飲，重置冰塊等級
    if (temp === '熱') {
      iceLevel.value = '正常冰'
    }
  }

  /**
   * 設定冰塊等級
   */
  function setIceLevel(level: IceLevel): void {
    iceLevel.value = level
  }

  /**
   * 設定甜度等級
   */
  function setSugarLevel(level: SugarLevel): void {
    sugarLevel.value = level
  }

  /**
   * 設定品項折扣
   */
  function setItemDiscount(discount: number): void {
    itemDiscount.value = Math.max(0, discount)
  }

  /**
   * 重置所有規格（用於開啟新的規格選擇）
   */
  function resetSpec(): void {
    currentItem.value = null
    qty.value = 1
    spicy.value = '不辣'
    onion.value = ''
    garlic.value = ''
    sauce.value = ''
    custom.value = []
    drinkTemp.value = '冰'
    iceLevel.value = '正常冰'
    sugarLevel.value = '全糖'
    itemDiscount.value = 0
  }

  /**
   * 取得當前規格的完整資料（用於加入購物車）
   */
  function getCurrentSpec() {
    return {
      qty: qty.value,
      spicy: spicy.value,
      onion: onion.value,
      garlic: garlic.value,
      sauce: sauce.value,
      custom: [...custom.value],
      drinkTemp: drinkTemp.value,
      iceLevel: iceLevel.value,
      sugarLevel: sugarLevel.value,
      itemDiscount: itemDiscount.value
    }
  }

  return {
    // State
    currentItem,
    qty,
    spicy,
    onion,
    garlic,
    sauce,
    custom,
    drinkTemp,
    iceLevel,
    sugarLevel,
    itemDiscount,

    // Actions
    setCurrentItem,
    setQuantity,
    incrementQuantity,
    decrementQuantity,
    setSpicy,
    setOnion,
    setGarlic,
    setSauce,
    addCustomTag,
    removeCustomTag,
    setDrinkTemperature,
    setIceLevel,
    setSugarLevel,
    setItemDiscount,
    resetSpec,
    getCurrentSpec
  }
})
