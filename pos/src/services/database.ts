/**
 * IndexedDB 資料庫服務（使用 Dexie.js）
 */

import Dexie, { Table } from 'dexie'
import type {
  Inventory,
  RestockRecord,
  RestockQueryOptions,
  StockChangeLog,
  StockChangeLogQuery,
  StocktakeRecord,
  MenuItem
} from '@/types'

/**
 * 夯肉 POS 資料庫
 */
class HangrouPOSDatabase extends Dexie {
  // 菜單品項表
  items!: Table<MenuItem, number>
  // 庫存表
  inventory!: Table<Inventory, number>
  // 進貨歷史表
  restockHistory!: Table<RestockRecord, string>
  // 庫存變更日誌表
  stockChangeLogs!: Table<StockChangeLog, string>
  // 盤點記錄表
  stocktakeRecords!: Table<StocktakeRecord, string>

  constructor() {
    super('HangrouPOSDB')

    // 定義資料庫版本和 Schema（版本 1）
    this.version(1).stores({
      inventory: 'itemId, currentStock, lastRestockDate, *unit',
      restockHistory: 'id, itemId, restockDate, supplierName, createdAt'
    })

    // 升級到版本 3（新增庫存變更日誌、盤點記錄、菜單品項表）
    this.version(3).stores({
      items: 'id, category, active, sortOrder, createdAt',
      inventory: 'itemId, currentStock, lastRestockDate, *unit',
      restockHistory: 'id, itemId, restockDate, supplierName, createdAt',
      stockChangeLogs: 'id, itemId, changeType, createdAt, businessDate, relatedId',
      stocktakeRecords: 'id, stocktakeDate, createdAt'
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

// ===== 庫存變更日誌 CRUD 操作 =====

/**
 * 新增庫存變更日誌
 */
export async function addStockChangeLog(log: StockChangeLog): Promise<void> {
  try {
    await db.stockChangeLogs.add(log)
  } catch (error) {
    console.error('新增庫存變更日誌失敗：', error)
    throw error
  }
}

/**
 * 查詢庫存變更日誌
 */
export async function queryStockChangeLogs(
  options: StockChangeLogQuery = {}
): Promise<StockChangeLog[]> {
  try {
    let collection = db.stockChangeLogs.toCollection()

    // 篩選品項
    if (options.itemId !== undefined) {
      collection = db.stockChangeLogs.where('itemId').equals(options.itemId)
    }

    // 篩選變更類型
    if (options.changeType) {
      collection = collection.filter(log => log.changeType === options.changeType)
    }

    // 篩選日期範圍
    if (options.startDate || options.endDate) {
      collection = collection.filter(log => {
        if (options.startDate && log.createdAt < options.startDate) return false
        if (options.endDate && log.createdAt > options.endDate) return false
        return true
      })
    }

    // 按時間降序排序
    const logs = await collection.reverse().sortBy('createdAt')
    return logs
  } catch (error) {
    console.error('查詢庫存變更日誌失敗：', error)
    throw error
  }
}

// ===== 盤點記錄 CRUD 操作 =====

/**
 * 新增盤點記錄
 */
export async function addStocktakeRecord(record: StocktakeRecord): Promise<void> {
  try {
    await db.stocktakeRecords.add(record)
  } catch (error) {
    console.error('新增盤點記錄失敗：', error)
    throw error
  }
}

/**
 * 查詢盤點記錄
 */
export async function getStocktakeRecords(
  options: { startDate?: string; endDate?: string } = {}
): Promise<StocktakeRecord[]> {
  try {
    let collection = db.stocktakeRecords.toCollection()

    // 篩選日期範圍
    if (options.startDate || options.endDate) {
      collection = collection.filter(record => {
        if (options.startDate && record.stocktakeDate < options.startDate) return false
        if (options.endDate && record.stocktakeDate > options.endDate) return false
        return true
      })
    }

    // 按盤點日期降序排序
    const records = await collection.reverse().sortBy('stocktakeDate')
    return records
  } catch (error) {
    console.error('查詢盤點記錄失敗：', error)
    throw error
  }
}

// ===== 菜單品項 CRUD 操作 =====

/**
 * 新增菜單品項
 */
export async function addMenuItem(item: MenuItem): Promise<void> {
  try {
    await db.items.add(item)
  } catch (error) {
    console.error('新增菜單品項失敗：', error)
    throw error
  }
}

/**
 * 更新菜單品項
 */
export async function updateMenuItem(
  id: number,
  data: Partial<MenuItem>
): Promise<void> {
  try {
    await db.items.update(id, {
      ...data,
      updatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('更新菜單品項失敗：', error)
    throw error
  }
}

/**
 * 軟刪除菜單品項（設為 inactive）
 */
export async function deleteMenuItem(id: number): Promise<void> {
  try {
    await db.items.update(id, {
      active: false,
      updatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('刪除菜單品項失敗：', error)
    throw error
  }
}

/**
 * 查詢所有菜單品項
 */
export async function getAllMenuItems(): Promise<MenuItem[]> {
  try {
    const items = await db.items.toArray()
    return items
  } catch (error) {
    console.error('查詢菜單品項失敗：', error)
    throw error
  }
}

/**
 * 初始化預設菜單品項（首次啟動時使用）
 */
export async function initializeDefaultMenuItems(): Promise<void> {
  try {
    // 檢查是否已有資料
    const existingItems = await db.items.toArray()
    if (existingItems.length > 0) {
      console.log('菜單品項已存在，跳過初始化')
      return
    }

    console.log('首次啟動，初始化預設菜單品項...')

    const now = new Date().toISOString()
    const defaultMenuItems: MenuItem[] = [
      { id: 1, name: '牛五花', category: 'beef', price: 120, icon: '🥩', desc: '澳洲進口牛五花', active: true, sortOrder: 1, createdAt: now, updatedAt: now },
      { id: 2, name: '牛小排', category: 'beef', price: 150, icon: '🥩', desc: '厚切牛小排', active: true, sortOrder: 2, createdAt: now, updatedAt: now },
      { id: 3, name: '牛舌', category: 'beef', price: 130, icon: '👅', desc: '鹽烤牛舌', active: true, sortOrder: 3, createdAt: now, updatedAt: now },
      { id: 4, name: '豬肋排', category: 'pork', price: 80, icon: '🍖', desc: '醃製豬肋排', active: true, sortOrder: 4, createdAt: now, updatedAt: now },
      { id: 5, name: '培根捲', category: 'pork', price: 50, icon: '🥓', desc: '培根捲蘆筍', active: true, sortOrder: 5, createdAt: now, updatedAt: now },
      { id: 6, name: '香腸', category: 'pork', price: 40, icon: '🌭', desc: '台式香腸', active: true, sortOrder: 6, createdAt: now, updatedAt: now },
      { id: 7, name: '雞肉串', category: 'chicken', price: 50, icon: '🍢', desc: '新鮮雞腿肉', active: true, sortOrder: 7, createdAt: now, updatedAt: now },
      { id: 8, name: '雞翅', category: 'chicken', price: 60, icon: '🍗', desc: '鹽烤雞翅', active: true, sortOrder: 8, createdAt: now, updatedAt: now },
      { id: 9, name: '烤玉米', category: 'vegetable', price: 40, icon: '🌽', desc: '碳烤玉米', active: true, sortOrder: 9, createdAt: now, updatedAt: now },
      { id: 10, name: '烤青椒', category: 'vegetable', price: 30, icon: '🫑', desc: '青椒塞肉', active: true, sortOrder: 10, createdAt: now, updatedAt: now },
      { id: 11, name: '串燒組合', category: 'skewer', price: 100, icon: '🍢', desc: '綜合串燒', active: true, sortOrder: 11, createdAt: now, updatedAt: now },
      { id: 12, name: '烤香菇', category: 'vegetable', price: 35, icon: '🍄', desc: '碳烤香菇', active: true, sortOrder: 12, createdAt: now, updatedAt: now },
      { id: 13, name: '可樂', category: 'drink', price: 30, icon: '🥤', desc: '可口可樂', active: true, sortOrder: 13, createdAt: now, updatedAt: now },
      { id: 14, name: '啤酒', category: 'drink', price: 60, icon: '🍺', desc: '台灣啤酒', active: true, sortOrder: 14, createdAt: now, updatedAt: now }
    ]

    await db.items.bulkAdd(defaultMenuItems)
    console.log('預設菜單品項初始化完成')
  } catch (error) {
    console.error('初始化預設菜單品項失敗：', error)
    throw error
  }
}

