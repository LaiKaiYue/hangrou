/**
 * 列印功能 Composable
 * 提供收據列印功能（預留 Capacitor 藍牙列印機整合介面）
 */

import { computed } from 'vue'
import { usePrinterStore } from '@/stores/printer'
import { useBusinessStore } from '@/stores/business'
import { printService } from '@/services/printService'
import type { Order } from '@/types/order'

export function usePrinter() {
  const printerStore = usePrinterStore()
  const businessStore = useBusinessStore()

  /**
   * 列印收據（主方法）
   */
  const printReceipt = async (order: Order): Promise<void> => {
    // 驗證訂單資料
    if (!order.items || order.items.length === 0) {
      throw new Error('訂單不能為空')
    }
    if (order.total < 0) {
      throw new Error('訂單金額不能為負數')
    }

    try {
      printerStore.setStatus('printing')

      // 格式化收據內容
      const format = printerStore.getFormat
      const content = printService.formatReceipt(order, format)

      // 根據模式列印
      if (printerStore.mode === 'browser') {
        await printService.printViaBrowser(content, printerStore.settings.copies)
      } else if (printerStore.mode === 'bluetooth') {
        // 未來實作
        throw new Error('藍牙列印功能尚未實作')
      } else {
        throw new Error(`不支援的列印模式：${printerStore.mode}`)
      }

      // 更新狀態
      printerStore.setStatus('idle')
      printerStore.setLastPrintedOrder(order.orderNumber)
      printerStore.removeFromPrintQueue(order.orderNumber)

    } catch (error) {
      printerStore.setError(error instanceof Error ? error.message : '列印失敗')

      // 加入列印佇列
      printerStore.addToPrintQueue(order.orderNumber)

      throw error
    }
  }

  /**
   * 批次重新列印佇列中的訂單
   */
  const printQueueOrders = async (): Promise<string[]> => {
    const queue = [...printerStore.printQueue]
    const failed: string[] = []

    for (const orderNumber of queue) {
      const order = businessStore.todayOrders.find(o => o.orderNumber === orderNumber)

      if (!order) {
        console.error(`找不到訂單 ${orderNumber}`)
        failed.push(orderNumber)
        continue
      }

      try {
        await printReceipt(order)
      } catch (error) {
        console.error(`列印 ${orderNumber} 失敗：`, error)
        failed.push(orderNumber)
      }
    }

    return failed
  }

  /**
   * 測試列印（生成範例訂單）
   */
  const testPrint = async (): Promise<void> => {
    const testOrder: Order = {
      orderNumber: '#TEST00001',
      items: [
        {
          itemId: 1,
          menuItem: {
            id: 1,
            name: '烤雞腿串',
            price: 50,
            category: 'chicken',
            icon: '🍗',
            desc: '香嫩多汁的烤雞腿串'
          },
          qty: 2,
          spicy: '中辣',
          onion: '多',
          garlic: '正常',
          sauce: '正常',
          custom: [],
          itemDiscount: 5,
          finalPrice: 45
        }
      ],
      subtotal: 90,
      itemDiscountTotal: 10,
      autoDiscount: 0,
      discountDetails: [],
      manualDiscount: 0,
      totalDiscount: 0,
      total: 90,
      paidAmount: 100,
      change: 10,
      timestamp: new Date().toISOString(),
      businessDate: new Date().toISOString().split('T')[0]
    }

    await printReceipt(testOrder)
  }

  return {
    // State
    status: computed(() => printerStore.status),
    errorMessage: computed(() => printerStore.errorMessage),
    printQueue: computed(() => printerStore.printQueue),

    // Methods
    printReceipt,
    printQueueOrders,
    testPrint,
    clearError: () => printerStore.clearError()
  }
}
