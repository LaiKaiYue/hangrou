/**
 * 庫存業務邏輯服務
 */

import { useInventoryStore } from '@/stores'
import { addStockChangeLog, addStocktakeRecord } from './database'
import { generateId } from '@/utils/formatters'
import type {
  Order,
  StockChangeLog,
  StocktakeItem,
  StocktakeRecord
} from '@/types'

/**
 * 處理訂單庫存扣減
 * @param order 訂單物件
 */
export async function processOrderStockDeduction(order: Order): Promise<void> {
  const inventoryStore = useInventoryStore()
  const businessDate = order.businessDate

  for (const item of order.items) {
    // 1. 檢查品項是否有庫存管理
    const inventory = inventoryStore.getInventoryByItemId(item.itemId)
    if (!inventory) {
      console.warn(`品項 ${item.menuItem.name} 未啟用庫存管理，跳過扣減`)
      continue
    }

    // 2. 記錄變更前庫存
    const stockBefore = inventory.currentStock

    // 3. 扣減庫存
    await inventoryStore.decreaseStock(item.itemId, item.qty)

    // 4. 累加今日已售數量（Phase 2 需求：每日銷售統計）
    inventoryStore.increaseDailySold(item.itemId, item.qty)

    // 5. 計算變更後庫存
    const stockAfter = stockBefore - item.qty

    // 6. 記錄變更日誌
    await logStockChange({
      itemId: item.itemId,
      itemName: item.menuItem.name,
      changeType: 'sale',
      quantityChange: -item.qty,
      stockBefore,
      stockAfter,
      relatedId: order.orderNumber,
      businessDate
    })
  }
}

/**
 * 記錄庫存變更日誌
 * @param log 變更日誌物件（不含 id 和 createdAt）
 */
export async function logStockChange(
  log: Omit<StockChangeLog, 'id' | 'createdAt'>
): Promise<void> {
  const logRecord: StockChangeLog = {
    id: generateId('log'),
    ...log,
    createdAt: new Date().toISOString()
  }

  await addStockChangeLog(logRecord)
}

/**
 * 提交盤點結果
 * @param data 盤點資料
 */
export async function submitStocktake(data: {
  stocktakeDate: string
  items: StocktakeItem[]
  note?: string
}): Promise<void> {
  const inventoryStore = useInventoryStore()
  const stocktakeId = generateId('stocktake')

  // 1. 創建盤點記錄
  const record: StocktakeRecord = {
    id: stocktakeId,
    stocktakeDate: data.stocktakeDate,
    items: data.items.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      systemStock: item.systemStock,
      actualStock: item.actualStock,
      difference: item.difference,
      reason: item.difference !== 0 ? '盤點差異' : undefined
    })),
    totalDifference: data.items.reduce((sum, item) => sum + item.difference, 0),
    note: data.note,
    createdAt: new Date().toISOString()
  }

  // 2. 儲存盤點記錄
  await addStocktakeRecord(record)

  // 3. 更新庫存 + 記錄變更日誌
  for (const item of data.items) {
    if (item.difference === 0) continue // 無差異，跳過

    // 更新庫存
    await inventoryStore.setStock(item.itemId, item.actualStock)

    // 記錄變更日誌
    await logStockChange({
      itemId: item.itemId,
      itemName: item.itemName,
      changeType: 'stocktake',
      quantityChange: item.difference,
      stockBefore: item.systemStock,
      stockAfter: item.actualStock,
      relatedId: stocktakeId,
      reason: '盤點差異',
      businessDate: data.stocktakeDate
    })
  }
}
