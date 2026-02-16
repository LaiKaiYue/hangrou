/**
 * IndexedDB 資料庫服務（使用 Dexie.js）
 */

import Dexie, { Table } from 'dexie'
import type { Inventory, RestockRecord, RestockQueryOptions } from '@/types'

/**
 * 夯肉 POS 資料庫
 */
class HangrouPOSDatabase extends Dexie {
  // 庫存表
  inventory!: Table<Inventory, number>
  // 進貨歷史表
  restockHistory!: Table<RestockRecord, string>

  constructor() {
    super('HangrouPOSDB')

    // 定義資料庫版本和 Schema
    this.version(1).stores({
      inventory: 'itemId, currentStock, lastRestockDate, *unit',
      restockHistory: 'id, itemId, restockDate, supplierName, createdAt'
    })
  }
}

// 建立資料庫實例
export const db = new HangrouPOSDatabase()

// ===== 庫存 CRUD 操作 =====

/**
 * 批量儲存庫存記錄（初始化時使用）
 */
export async function bulkSaveInventory(inventoryList: Inventory[]): Promise<void> {
  try {
    await db.inventory.bulkPut(inventoryList)
  } catch (error) {
    console.error('批量儲存庫存失敗：', error)
    throw error
  }
}

/**
 * 儲存單筆庫存記錄
 */
export async function saveInventory(inventory: Inventory): Promise<void> {
  try {
    await db.inventory.put(inventory)
  } catch (error) {
    console.error('儲存庫存失敗：', error)
    throw error
  }
}

/**
 * 根據品項 ID 取得庫存
 */
export async function getInventoryByItemId(itemId: number): Promise<Inventory | undefined> {
  try {
    return await db.inventory.get(itemId)
  } catch (error) {
    console.error('查詢庫存失敗：', error)
    throw error
  }
}

/**
 * 取得所有庫存記錄
 */
export async function getAllInventory(): Promise<Inventory[]> {
  try {
    return await db.inventory.toArray()
  } catch (error) {
    console.error('查詢所有庫存失敗：', error)
    throw error
  }
}

/**
 * 刪除庫存記錄
 */
export async function deleteInventory(itemId: number): Promise<void> {
  try {
    await db.inventory.delete(itemId)
  } catch (error) {
    console.error('刪除庫存失敗：', error)
    throw error
  }
}

// ===== 進貨記錄 CRUD 操作 =====

/**
 * 新增進貨記錄
 */
export async function addRestockRecord(record: RestockRecord): Promise<string> {
  try {
    await db.restockHistory.add(record)
    return record.id
  } catch (error) {
    console.error('新增進貨記錄失敗：', error)
    throw error
  }
}

/**
 * 查詢進貨記錄
 */
export async function queryRestockRecords(
  options: RestockQueryOptions = {}
): Promise<RestockRecord[]> {
  try {
    let collection = db.restockHistory.orderBy('createdAt').reverse()

    // 根據條件篩選
    if (options.itemId) {
      collection = db.restockHistory.where('itemId').equals(options.itemId)
    }

    let records = await collection.toArray()

    // 進一步篩選（日期範圍、供應商）
    if (options.startDate) {
      records = records.filter(r => r.restockDate >= options.startDate!)
    }
    if (options.endDate) {
      records = records.filter(r => r.restockDate <= options.endDate!)
    }
    if (options.supplierName) {
      records = records.filter(r =>
        r.supplierName.includes(options.supplierName!)
      )
    }

    return records
  } catch (error) {
    console.error('查詢進貨記錄失敗：', error)
    throw error
  }
}

/**
 * 刪除進貨記錄
 */
export async function deleteRestockRecord(id: string): Promise<void> {
  try {
    await db.restockHistory.delete(id)
  } catch (error) {
    console.error('刪除進貨記錄失敗：', error)
    throw error
  }
}

/**
 * 清除所有庫存資料（測試用）
 */
export async function clearAllInventoryData(): Promise<void> {
  try {
    await db.inventory.clear()
    await db.restockHistory.clear()
  } catch (error) {
    console.error('清除庫存資料失敗：', error)
    throw error
  }
}
