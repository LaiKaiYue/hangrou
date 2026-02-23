/**
 * 菜單管理業務邏輯服務
 */

import {
  addMenuItem as dbAddMenuItem,
  updateMenuItem as dbUpdateMenuItem,
  getAllMenuItems
} from './database'
import { saveInventory } from './database'
import { logStockChange } from './InventoryService'
import type { MenuItem, Inventory, InventoryUnit } from '@/types'

/**
 * 生成新的菜單品項 ID
 */
async function generateNewItemId(): Promise<number> {
  try {
    const items = await getAllMenuItems()
    const existingIds = items.map(item => item.id)
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0
    return maxId + 1
  } catch (error) {
    console.error('生成品項 ID 失敗：', error)
    return 1
  }
}

/**
 * 新增菜單品項（含庫存同步）
 */
export async function addMenuItem(data: {
  name: string
  category: string
  price: number
  icon: string
  desc?: string
  initialStock: number
  unit: InventoryUnit
  safeStock?: number
}): Promise<void> {
  // 1. 生成新 ID
  const newId = await generateNewItemId()

  // 2. 創建 MenuItem
  const now = new Date().toISOString()
  const menuItem: MenuItem = {
    id: newId,
    name: data.name,
    category: data.category as any,
    price: data.price,
    icon: data.icon,
    desc: data.desc || '',
    active: true,
    sortOrder: newId,
    createdAt: now,
    updatedAt: now
  }

  // 3. 儲存到 IndexedDB items 表
  await dbAddMenuItem(menuItem)

  // 4. 同步建立庫存記錄
  const inventory: Inventory = {
    itemId: newId,
    itemName: data.name,
    currentStock: data.initialStock,
    unit: data.unit,
    safeStock: data.safeStock,
    createdAt: now,
    updatedAt: now
  }
  await saveInventory(inventory)

  // 5. 記錄初始庫存日誌
  if (data.initialStock > 0) {
    await logStockChange({
      itemId: newId,
      itemName: data.name,
      changeType: 'adjustment',
      quantityChange: data.initialStock,
      stockBefore: 0,
      stockAfter: data.initialStock,
      reason: '新品項初始庫存設定',
      businessDate: new Date().toISOString().split('T')[0]
    })
  }
}

/**
 * 更新菜單品項
 */
export async function updateMenuItem(
  id: number,
  data: {
    name?: string
    price?: number
    icon?: string
    desc?: string
  }
): Promise<void> {
  await dbUpdateMenuItem(id, data)
}
