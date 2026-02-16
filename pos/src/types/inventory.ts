/**
 * 庫存管理相關類型定義
 */

/**
 * 庫存單位
 */
export type InventoryUnit = '串' | '瓶' | '公斤' | '份' | '個' | '盒'

/**
 * 庫存記錄
 */
export interface Inventory {
  /** 庫存 ID（與 MenuItem.id 一致） */
  itemId: number
  /** 品項名稱（冗餘欄位，方便查詢） */
  itemName: string
  /** 當前庫存數量 */
  currentStock: number
  /** 庫存單位 */
  unit: InventoryUnit
  /** 安全庫存量（警戒值，Phase 3 使用） */
  safeStock?: number
  /** 最後進貨日期（YYYY-MM-DD） */
  lastRestockDate?: string
  /** 建立時間（ISO 8601） */
  createdAt: string
  /** 更新時間（ISO 8601） */
  updatedAt: string
}

/**
 * 進貨記錄
 */
export interface RestockRecord {
  /** 進貨記錄 ID（自動生成，格式：restock_timestamp_random） */
  id: string
  /** 品項 ID */
  itemId: number
  /** 品項名稱（冗餘欄位） */
  itemName: string
  /** 進貨數量 */
  quantity: number
  /** 庫存單位 */
  unit: InventoryUnit
  /** 供應商名稱（自由輸入） */
  supplierName: string
  /** 進貨價格（新台幣，可選） */
  costPrice?: number
  /** 進貨日期（YYYY-MM-DD） */
  restockDate: string
  /** 備註 */
  note?: string
  /** 建立時間（ISO 8601） */
  createdAt: string
}

/**
 * 庫存狀態（Pinia Store）
 */
export interface InventoryState {
  /** 庫存列表（以 itemId 為鍵） */
  inventoryMap: Record<number, Inventory>
  /** 是否已初始化庫存 */
  isInitialized: boolean
  /** 當前編輯的庫存項 */
  currentEditItem: Inventory | null
}

/**
 * 進貨歷史查詢條件
 */
export interface RestockQueryOptions {
  /** 品項 ID */
  itemId?: number
  /** 開始日期（YYYY-MM-DD） */
  startDate?: string
  /** 結束日期（YYYY-MM-DD） */
  endDate?: string
  /** 供應商名稱（模糊搜尋） */
  supplierName?: string
}

/**
 * 低庫存品項資訊
 */
export interface LowStockItem {
  /** 品項 ID */
  itemId: number
  /** 品項名稱 */
  itemName: string
  /** 當前庫存 */
  currentStock: number
  /** 安全庫存 */
  safeStock: number
  /** 單位 */
  unit: InventoryUnit
  /** 差異數量（safeStock - currentStock） */
  difference: number
}
