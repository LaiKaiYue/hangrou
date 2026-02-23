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

  // === 新增欄位（定時上下架與每日限量） ===
  /** 可用開始日期（YYYY-MM-DD，可選） */
  availableFrom?: string
  /** 可用結束日期（YYYY-MM-DD，可選） */
  availableTo?: string
  /** 每日限量（可選，不填表示不限量） */
  dailyLimit?: number
  /** 今日已售（默認 0） */
  dailySold: number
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

/**
 * 庫存變更日誌
 */
export interface StockChangeLog {
  /** 主鍵：log_timestamp_random */
  id: string
  /** 品項 ID */
  itemId: number
  /** 品項名稱 */
  itemName: string
  /** 變更類型 */
  changeType: 'restock' | 'sale' | 'stocktake' | 'adjustment' | 'wastage'
  /** 變更數量（正數=增加，負數=減少） */
  quantityChange: number
  /** 變更前庫存 */
  stockBefore: number
  /** 變更後庫存 */
  stockAfter: number
  /** 關聯 ID（訂單號/進貨ID/盤點ID） */
  relatedId?: string
  /** 原因說明 */
  reason?: string
  /** 建立時間 */
  createdAt: string
  /** 營業日期 */
  businessDate: string
}

/**
 * 庫存變更日誌查詢選項
 */
export interface StockChangeLogQuery {
  /** 品項 ID */
  itemId?: number
  /** 變更類型 */
  changeType?: StockChangeLog['changeType']
  /** 開始日期 */
  startDate?: string
  /** 結束日期 */
  endDate?: string
}

/**
 * 盤點品項
 */
export interface StocktakeItem {
  /** 品項 ID */
  itemId: number
  /** 品項名稱 */
  itemName: string
  /** 系統庫存 */
  systemStock: number
  /** 實際盤點數量 */
  actualStock: number
  /** 差異 */
  difference: number
  /** 差異原因 */
  reason?: string
}

/**
 * 盤點記錄
 */
export interface StocktakeRecord {
  /** 主鍵：stocktake_timestamp_random */
  id: string
  /** 盤點日期 */
  stocktakeDate: string
  /** 盤點品項明細 */
  items: Array<{
    itemId: number
    itemName: string
    systemStock: number
    actualStock: number
    difference: number
    reason?: string
  }>
  /** 總差異數量 */
  totalDifference: number
  /** 盤點備註 */
  note?: string
  /** 建立時間 */
  createdAt: string
}
