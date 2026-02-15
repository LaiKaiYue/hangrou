/**
 * 報表生成 Composable
 * 提供銷售報表、統計分析功能
 */

import { computed } from 'vue'
import { useBusinessStore } from '@/stores'
import { useStorage } from './useStorage'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { calculateAverageOrderValue } from '@/utils/calculations'
import type { Order, DailyStats, TopSellingItem } from '@/types'
import { TOP_SELLING_ITEMS_COUNT } from '@/utils/constants'

/**
 * 使用報表生成
 */
export function useReports() {
  const businessStore = useBusinessStore()
  const storage = useStorage()

  /**
   * 今日統計
   */
  const todayStats = computed(() => businessStore.dailyStats)

  /**
   * 今日訂單列表
   */
  const todayOrders = computed(() => businessStore.todayOrders)

  /**
   * 熱銷商品 TOP N
   */
  const topSellingItems = computed((): TopSellingItem[] => {
    const itemSales = todayStats.value.itemSales
    const items = Object.values(itemSales)

    // 按營業額排序
    const sorted = items.sort((a, b) => b.revenue - a.revenue)

    // 取前 N 名並加上排名
    return sorted.slice(0, TOP_SELLING_ITEMS_COUNT).map((item, index) => ({
      rank: index + 1,
      name: item.name,
      qty: item.qty,
      revenue: item.revenue
    }))
  })

  /**
   * 平均客單價
   */
  const averageOrderValue = computed(() => {
    return calculateAverageOrderValue(
      businessStore.todayRevenue,
      businessStore.todayOrderCount
    )
  })

  /**
   * 生成日報表資料
   */
  function generateDailyReport(date: string): DailyStats | null {
    // 如果是今日，返回當前統計
    if (date === businessStore.businessDate) {
      return todayStats.value
    }

    // 否則從 localStorage 載入
    return storage.loadDailyStats(date)
  }

  /**
   * 生成週報表資料
   */
  function generateWeeklyReport(startDate: string, endDate: string): {
    totalRevenue: number
    totalOrders: number
    dailyData: Array<{ date: string; revenue: number; orderCount: number }>
  } {
    const dailyStatsArray = storage.loadDailyStatsRange(startDate, endDate)

    let totalRevenue = 0
    let totalOrders = 0
    const dailyData = dailyStatsArray.map(stats => {
      totalRevenue += stats.totalRevenue
      totalOrders += stats.orderCount
      return {
        date: stats.date,
        revenue: stats.totalRevenue,
        orderCount: stats.orderCount
      }
    })

    return { totalRevenue, totalOrders, dailyData }
  }

  /**
   * 生成月報表資料
   */
  function generateMonthlyReport(year: number, month: number): {
    totalRevenue: number
    totalOrders: number
    dailyData: Array<{ date: string; revenue: number; orderCount: number }>
  } {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const lastDay = new Date(year, month, 0).getDate()
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

    return generateWeeklyReport(startDate, endDate)
  }

  /**
   * 匯出 CSV 格式的訂單明細（包含品項明細）
   */
  function exportOrdersToCSV(orders: Order[]): string {
    const headers = [
      '訂單編號',
      '日期',
      '時間',
      '品項名稱',
      '數量',
      '單價',
      '品項折扣',
      '品項小計',
      '訂單小計',
      '自動折扣',
      '手動折扣',
      '總折扣',
      '實付金額',
      '找零'
    ]

    const rows: string[] = []

    orders.forEach(order => {
      const date = formatDate(order.timestamp)
      const time = new Date(order.timestamp).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })

      // 每個品項一行
      order.items.forEach((item, index) => {
        // 計算品項小計
        const itemSubtotal = item.menuItem.price * item.qty
        const itemDiscount = item.itemDiscount || 0

        // 只在第一個品項顯示訂單級別資訊
        const orderSubtotal = index === 0 ? order.subtotal : ''
        const autoDiscount = index === 0 ? order.autoDiscount : ''
        const manualDiscount = index === 0 ? order.manualDiscount : ''
        const totalDiscount = index === 0 ? order.totalDiscount : ''
        const total = index === 0 ? order.total : ''
        const change = index === 0 ? order.change : ''

        rows.push([
          order.orderNumber,
          date,
          time,
          item.menuItem.name,
          item.qty,
          item.menuItem.price,
          itemDiscount,
          itemSubtotal - itemDiscount,
          orderSubtotal,
          autoDiscount,
          manualDiscount,
          totalDiscount,
          total,
          change
        ].join(','))
      })
    })

    return [headers.join(','), ...rows].join('\n')
  }

  /**
   * 匯出銷售統計到 CSV
   */
  function exportStatsToCSV(stats: DailyStats): string {
    // 基本統計
    const summary = [
      ['統計項目', '數值'],
      ['日期', stats.date],
      ['總營業額', formatCurrency(stats.totalRevenue)],
      ['總折扣', formatCurrency(stats.totalDiscount)],
      ['利潤', formatCurrency(stats.totalRevenue - stats.totalDiscount)],
      ['訂單數量', stats.orderCount],
      ['平均客單價', formatCurrency(calculateAverageOrderValue(stats.totalRevenue, stats.orderCount))],
      [''],
      ['品項銷售排行'],
      ['排名', '品項', '數量', '營業額']
    ]

    // 品項銷售
    const items = Object.values(stats.itemSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, TOP_SELLING_ITEMS_COUNT)
      .map((item, index) => [
        index + 1,
        item.name,
        item.qty,
        formatCurrency(item.revenue)
      ])

    const allRows = [...summary, ...items]
    return allRows.map(row => row.join(',')).join('\n')
  }

  /**
   * 下載 CSV 檔案
   */
  function downloadCSV(content: string, filename: string): void {
    // 加入 BOM 以支援 Excel 正確顯示中文
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return {
    // Computed
    todayStats,
    todayOrders,
    topSellingItems,
    averageOrderValue,

    // Methods
    generateDailyReport,
    generateWeeklyReport,
    generateMonthlyReport,
    exportOrdersToCSV,
    exportStatsToCSV,
    downloadCSV
  }
}
