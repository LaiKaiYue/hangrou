/**
 * 本地存儲 Composable
 * 提供 localStorage 存取功能（未來可擴展為 IndexedDB）
 */

import type { Order, DailyStats } from '@/types'
import {
  STORAGE_KEY_ORDERS,
  STORAGE_KEY_BUSINESS_DATE,
  STORAGE_KEY_DAILY_STATS_PREFIX
} from '@/utils/constants'

/**
 * 使用本地存儲
 */
export function useStorage() {
  /**
   * 儲存資料到 localStorage
   */
  function setItem<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value)
      localStorage.setItem(key, serialized)
    } catch (error) {
      console.error(`儲存資料失敗 (key: ${key}):`, error)
    }
  }

  /**
   * 從 localStorage 讀取資料
   */
  function getItem<T>(key: string, defaultValue?: T): T | null {
    try {
      const serialized = localStorage.getItem(key)
      if (serialized === null) {
        return defaultValue !== undefined ? defaultValue : null
      }
      return JSON.parse(serialized) as T
    } catch (error) {
      console.error(`讀取資料失敗 (key: ${key}):`, error)
      return defaultValue !== undefined ? defaultValue : null
    }
  }

  /**
   * 從 localStorage 刪除資料
   */
  function removeItem(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error(`刪除資料失敗 (key: ${key}):`, error)
    }
  }

  /**
   * 清空 localStorage
   */
  function clear(): void {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('清空 localStorage 失敗:', error)
    }
  }

  /**
   * 儲存訂單列表
   */
  function saveOrders(orders: Order[]): void {
    setItem(STORAGE_KEY_ORDERS, orders)
  }

  /**
   * 讀取訂單列表
   */
  function loadOrders(): Order[] {
    return getItem<Order[]>(STORAGE_KEY_ORDERS, [])!
  }

  /**
   * 新增單筆訂單
   */
  function addOrder(order: Order): void {
    const orders = loadOrders()
    orders.push(order)
    saveOrders(orders)
  }

  /**
   * 儲存營業日期
   */
  function saveBusinessDate(date: string): void {
    setItem(STORAGE_KEY_BUSINESS_DATE, date)
  }

  /**
   * 讀取營業日期
   */
  function loadBusinessDate(): string | null {
    return getItem<string>(STORAGE_KEY_BUSINESS_DATE)
  }

  /**
   * 儲存日統計
   */
  function saveDailyStats(date: string, stats: DailyStats): void {
    const key = `${STORAGE_KEY_DAILY_STATS_PREFIX}${date}`
    setItem(key, stats)
  }

  /**
   * 讀取日統計
   */
  function loadDailyStats(date: string): DailyStats | null {
    const key = `${STORAGE_KEY_DAILY_STATS_PREFIX}${date}`
    return getItem<DailyStats>(key)
  }

  /**
   * 刪除日統計
   */
  function removeDailyStats(date: string): void {
    const key = `${STORAGE_KEY_DAILY_STATS_PREFIX}${date}`
    removeItem(key)
  }

  /**
   * 取得所有日統計的日期列表
   */
  function getAllDailyStatsKeys(): string[] {
    const keys: string[] = []
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith(STORAGE_KEY_DAILY_STATS_PREFIX)) {
          // 提取日期部分
          const date = key.replace(STORAGE_KEY_DAILY_STATS_PREFIX, '')
          keys.push(date)
        }
      }
    } catch (error) {
      console.error('取得日統計鍵名失敗:', error)
    }
    return keys.sort() // 排序日期
  }

  /**
   * 載入指定日期範圍的日統計
   */
  function loadDailyStatsRange(startDate: string, endDate: string): DailyStats[] {
    const allDates = getAllDailyStatsKeys()
    const filteredDates = allDates.filter(date => date >= startDate && date <= endDate)

    return filteredDates
      .map(date => loadDailyStats(date))
      .filter((stats): stats is DailyStats => stats !== null)
  }

  /**
   * 清除所有統計資料
   */
  function clearAllStats(): void {
    const dates = getAllDailyStatsKeys()
    dates.forEach(date => removeDailyStats(date))
    removeItem(STORAGE_KEY_ORDERS)
  }

  /**
   * 計算 localStorage 使用情況
   */
  function getStorageUsage(): {
    used: number
    total: number
    percentage: number
  } {
    let used = 0

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) {
          const value = localStorage.getItem(key)
          if (value) {
            used += key.length + value.length
          }
        }
      }
    } catch (error) {
      console.error('計算 localStorage 使用量失敗:', error)
    }

    // localStorage 通常最大為 5MB（5 * 1024 * 1024 bytes）
    const total = 5 * 1024 * 1024
    const percentage = (used / total) * 100

    return { used, total, percentage }
  }

  return {
    // 基本操作
    setItem,
    getItem,
    removeItem,
    clear,

    // 訂單操作
    saveOrders,
    loadOrders,
    addOrder,

    // 營業日期操作
    saveBusinessDate,
    loadBusinessDate,

    // 統計資料操作
    saveDailyStats,
    loadDailyStats,
    removeDailyStats,
    getAllDailyStatsKeys,
    loadDailyStatsRange,
    clearAllStats,

    // 工具函數
    getStorageUsage
  }
}
