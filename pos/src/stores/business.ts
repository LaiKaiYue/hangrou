/**
 * 營業統計 Store
 * 管理營業日期、訂單記錄、統計數據
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { formatDate } from '@/utils/formatters'
import type {
  Order,
  DailyStats,
  WeeklyStats,
  MonthlyStats,
  HourlyData,
  CategorySales
} from '@/types'

// 初始化空的時段數據
const createEmptyHourlyData = (): HourlyData => ({
  '17': 0,
  '18': 0,
  '19': 0,
  '20': 0,
  '21': 0,
  '22': 0,
  '23': 0
})

// 初始化空的分類銷售數據
const createEmptyCategorySales = (): CategorySales => ({
  beef: 0,
  pork: 0,
  chicken: 0,
  vegetable: 0,
  skewer: 0,
  drink: 0
})

// 初始化空的日統計
const createEmptyDailyStats = (date: string): DailyStats => ({
  date,
  totalRevenue: 0,
  totalDiscount: 0,
  orderCount: 0,
  orders: [],
  hourlyData: createEmptyHourlyData(),
  itemSales: {},
  categorySales: createEmptyCategorySales()
})

export const useBusinessStore = defineStore('business', () => {
  // ===== State =====

  /**
   * 營業日期（YYYY-MM-DD）
   */
  const businessDate = ref<string>(formatDate(new Date()))

  /**
   * 日統計
   */
  const dailyStats = ref<DailyStats>(createEmptyDailyStats(businessDate.value))

  /**
   * 週統計
   */
  const weeklyStats = ref<WeeklyStats>({
    dailyData: [],
    totalRevenue: 0,
    totalOrders: 0,
    prevWeekRevenue: 0,
    prevWeekOrders: 0
  })

  /**
   * 月統計
   */
  const monthlyStats = ref<MonthlyStats>({
    dailyData: [],
    totalRevenue: 0,
    totalOrders: 0,
    prevMonthRevenue: 0,
    prevMonthOrders: 0
  })

  // ===== Getters =====

  /**
   * 今日訂單列表
   */
  const todayOrders = computed(() => dailyStats.value.orders)

  /**
   * 今日訂單數量
   */
  const todayOrderCount = computed(() => dailyStats.value.orderCount)

  /**
   * 今日營業額
   */
  const todayRevenue = computed(() => dailyStats.value.totalRevenue)

  /**
   * 今日折扣總額
   */
  const todayDiscount = computed(() => dailyStats.value.totalDiscount)

  /**
   * 今日利潤（營業額 - 折扣）
   */
  const todayProfit = computed(() => {
    return dailyStats.value.totalRevenue - dailyStats.value.totalDiscount
  })

  // ===== Actions =====

  /**
   * 設定營業日期
   */
  function setBusinessDate(date: string): void {
    businessDate.value = date
    // 如果日統計的日期不匹配，建立新的空統計
    if (dailyStats.value.date !== date) {
      dailyStats.value = createEmptyDailyStats(date)
    }
  }

  /**
   * 新增訂單到統計中
   */
  function addOrder(order: Order): void {
    // 確保訂單的營業日期與當前營業日期一致
    if (order.businessDate !== businessDate.value) {
      console.warn('訂單的營業日期與當前營業日期不一致')
      return
    }

    // 新增到訂單列表
    dailyStats.value.orders.push(order)

    // 更新統計數據
    dailyStats.value.orderCount++
    dailyStats.value.totalRevenue += order.subtotal // 使用小計（品項折扣後）
    dailyStats.value.totalDiscount += order.totalDiscount // 自動折扣 + 手動折扣

    // 更新時段數據
    const hour = new Date(order.timestamp).getHours()
    if (hour >= 17 && hour <= 23) {
      const hourKey = String(hour) as keyof HourlyData
      dailyStats.value.hourlyData[hourKey] += order.subtotal
    }

    // 更新品項銷售統計
    order.items.forEach(item => {
      const itemId = item.itemId
      if (!dailyStats.value.itemSales[itemId]) {
        dailyStats.value.itemSales[itemId] = {
          name: item.menuItem.name,
          qty: 0,
          revenue: 0
        }
      }
      dailyStats.value.itemSales[itemId].qty += item.qty
      dailyStats.value.itemSales[itemId].revenue += item.finalPrice * item.qty
    })

    // 更新分類銷售統計
    order.items.forEach(item => {
      const category = item.menuItem.category
      if (category !== 'all') {
        dailyStats.value.categorySales[category] += item.finalPrice * item.qty
      }
    })
  }

  /**
   * 重置日統計（開始新的營業日）
   */
  function resetDailyStats(): void {
    dailyStats.value = createEmptyDailyStats(businessDate.value)
  }

  /**
   * 更新週統計
   */
  function updateWeeklyStats(stats: WeeklyStats): void {
    weeklyStats.value = stats
  }

  /**
   * 更新月統計
   */
  function updateMonthlyStats(stats: MonthlyStats): void {
    monthlyStats.value = stats
  }

  /**
   * 清除所有統計數據
   */
  function clearAllStats(): void {
    resetDailyStats()
    weeklyStats.value = {
      dailyData: [],
      totalRevenue: 0,
      totalOrders: 0,
      prevWeekRevenue: 0,
      prevWeekOrders: 0
    }
    monthlyStats.value = {
      dailyData: [],
      totalRevenue: 0,
      totalOrders: 0,
      prevMonthRevenue: 0,
      prevMonthOrders: 0
    }
  }

  return {
    // State
    businessDate,
    dailyStats,
    weeklyStats,
    monthlyStats,

    // Getters
    todayOrders,
    todayOrderCount,
    todayRevenue,
    todayDiscount,
    todayProfit,

    // Actions
    setBusinessDate,
    addOrder,
    resetDailyStats,
    updateWeeklyStats,
    updateMonthlyStats,
    clearAllStats
  }
}, {
  // 持久化配置
  persist: {
    key: 'hangrou_pos_business',
    storage: localStorage
  }
})
