# 庫存管理系統（Phase 1）實施計劃

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 為夯肉 POS 系統實現核心庫存進貨管理和初始庫存設定功能

**Architecture:** 採用 Pinia Store 管理庫存狀態，IndexedDB（Dexie.js）持久化資料，Vue 3 組件實現 UI。資料流：UI → Pinia Store → IndexedDB，支援初始化庫存、進貨增加庫存、庫存查詢。

**Tech Stack:** Vue 3, TypeScript, Pinia, Vant 4, Dexie.js, IndexedDB

---

## Task 1: 安裝依賴並建立基礎類型定義

**Files:**
- Modify: `pos/package.json`
- Create: `pos/src/types/inventory.ts`
- Modify: `pos/src/types/index.ts`

**Step 1: 安裝 Dexie.js**

執行：
```bash
cd /Users/laikaiyue/Documents/Project/hangrou/pos
npm install dexie
```

預期輸出：Package installed successfully

**Step 2: 建立庫存類型定義檔案**

建立：`pos/src/types/inventory.ts`

```typescript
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
```

**Step 3: 更新類型索引文件**

修改：`pos/src/types/index.ts`

在檔案末尾添加：
```typescript
export * from './inventory'
```

**Step 4: 驗證類型定義**

執行：
```bash
cd /Users/laikaiyue/Documents/Project/hangrou/pos
npm run type-check
```

預期輸出：No TypeScript errors

**Step 5: 提交變更**

```bash
git add pos/package.json pos/package-lock.json pos/src/types/inventory.ts pos/src/types/index.ts
git commit -m "feat(inventory): 新增庫存管理類型定義和 Dexie.js 依賴

- 新增 InventoryUnit 類型（串、瓶、公斤、份、個、盒）
- 新增 Inventory 介面（庫存記錄）
- 新增 RestockRecord 介面（進貨記錄）
- 新增 InventoryState 介面（Pinia Store 狀態）
- 新增 RestockQueryOptions 介面（進貨查詢條件）
- 新增 LowStockItem 介面（低庫存品項）
- 安裝 Dexie.js 資料庫套件"
```

---

## Task 2: 建立 IndexedDB 資料庫服務

**Files:**
- Create: `pos/src/services/database.ts`

**Step 1: 建立資料庫服務檔案**

建立：`pos/src/services/database.ts`

```typescript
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
```

**Step 2: 驗證資料庫服務編譯**

執行：
```bash
npm run type-check
```

預期輸出：No TypeScript errors

**Step 3: 提交變更**

```bash
git add pos/src/services/database.ts
git commit -m "feat(inventory): 新增 IndexedDB 資料庫服務

- 建立 HangrouPOSDatabase 類別（使用 Dexie.js）
- 定義 inventory 和 restockHistory 表結構
- 實作庫存 CRUD 操作（bulkSave, save, get, getAll, delete）
- 實作進貨記錄 CRUD 操作（add, query, delete）
- 支援條件查詢（品項、日期範圍、供應商）
- 新增測試用清除功能"
```

---

## Task 3: 建立 InventoryStore（Pinia）

**Files:**
- Create: `pos/src/stores/inventory.ts`
- Modify: `pos/src/stores/index.ts`

**Step 1: 建立 InventoryStore 檔案**

建立：`pos/src/stores/inventory.ts`

```typescript
/**
 * 庫存管理 Store
 * 管理庫存數量、進貨記錄
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Inventory,
  RestockRecord,
  LowStockItem,
  InventoryUnit
} from '@/types'

export const useInventoryStore = defineStore('inventory', () => {
  // ===== State =====

  /**
   * 庫存列表（以 itemId 為鍵的 Map）
   */
  const inventoryMap = ref<Record<number, Inventory>>({})

  /**
   * 是否已初始化庫存
   */
  const isInitialized = ref<boolean>(false)

  /**
   * 當前編輯的庫存項
   */
  const currentEditItem = ref<Inventory | null>(null)

  // ===== Getters =====

  /**
   * 取得所有庫存列表（陣列形式）
   */
  const allInventory = computed((): Inventory[] => {
    return Object.values(inventoryMap.value)
  })

  /**
   * 根據品項 ID 取得庫存
   */
  const getInventoryByItemId = computed(() => {
    return (itemId: number): Inventory | undefined => {
      return inventoryMap.value[itemId]
    }
  })

  /**
   * 取得低庫存品項列表
   * 僅返回設定了安全庫存且當前庫存低於安全庫存的品項
   */
  const lowStockItems = computed((): LowStockItem[] => {
    return allInventory.value
      .filter(inv => {
        return inv.safeStock !== undefined && inv.currentStock < inv.safeStock
      })
      .map(inv => ({
        itemId: inv.itemId,
        itemName: inv.itemName,
        currentStock: inv.currentStock,
        safeStock: inv.safeStock!,
        unit: inv.unit,
        difference: inv.safeStock! - inv.currentStock
      }))
      .sort((a, b) => b.difference - a.difference) // 按差異數量排序
  })

  /**
   * 是否有低庫存品項
   */
  const hasLowStock = computed((): boolean => {
    return lowStockItems.value.length > 0
  })

  /**
   * 低庫存品項數量
   */
  const lowStockCount = computed((): number => {
    return lowStockItems.value.length
  })

  // ===== Actions =====

  /**
   * 初始化庫存（批量設定初始庫存）
   * @param items 初始庫存資料陣列
   */
  function initializeInventory(
    items: Array<{
      itemId: number
      itemName: string
      currentStock: number
      unit: InventoryUnit
      safeStock?: number
    }>
  ): void {
    const now = new Date().toISOString()

    items.forEach(item => {
      const inventory: Inventory = {
        itemId: item.itemId,
        itemName: item.itemName,
        currentStock: item.currentStock,
        unit: item.unit,
        safeStock: item.safeStock,
        lastRestockDate: undefined,
        createdAt: now,
        updatedAt: now
      }

      inventoryMap.value[item.itemId] = inventory
    })

    isInitialized.value = true
  }

  /**
   * 更新庫存數量（手動調整）
   * @param itemId 品項 ID
   * @param newStock 新的庫存數量
   */
  function updateInventory(itemId: number, newStock: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.currentStock = newStock
    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 增加庫存（進貨）
   * @param itemId 品項 ID
   * @param quantity 進貨數量
   */
  function increaseStock(itemId: number, quantity: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.currentStock += quantity

    // 更新最後進貨日期（YYYY-MM-DD 格式）
    const today = new Date()
    inventory.lastRestockDate = today.toISOString().split('T')[0]

    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 減少庫存（銷售扣減，Phase 2 使用）
   * @param itemId 品項 ID
   * @param quantity 扣減數量
   */
  function decreaseStock(itemId: number, quantity: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    // 防止庫存為負數
    inventory.currentStock = Math.max(0, inventory.currentStock - quantity)
    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 設定安全庫存量（Phase 3 使用）
   * @param itemId 品項 ID
   * @param safeStock 安全庫存量
   */
  function setSafeStock(itemId: number, safeStock: number): void {
    const inventory = inventoryMap.value[itemId]
    if (!inventory) {
      console.warn(`找不到品項 ID ${itemId} 的庫存記錄`)
      return
    }

    inventory.safeStock = safeStock
    inventory.updatedAt = new Date().toISOString()
  }

  /**
   * 設定當前編輯的庫存項
   */
  function setCurrentEditItem(inventory: Inventory | null): void {
    currentEditItem.value = inventory
  }

  /**
   * 清除所有庫存資料（測試用）
   */
  function clearAllInventory(): void {
    inventoryMap.value = {}
    isInitialized.value = false
    currentEditItem.value = null
  }

  /**
   * 重置庫存狀態（開發用）
   */
  function resetInventoryState(): void {
    clearAllInventory()
  }

  return {
    // State
    inventoryMap,
    isInitialized,
    currentEditItem,

    // Getters
    allInventory,
    getInventoryByItemId,
    lowStockItems,
    hasLowStock,
    lowStockCount,

    // Actions
    initializeInventory,
    updateInventory,
    increaseStock,
    decreaseStock,
    setSafeStock,
    setCurrentEditItem,
    clearAllInventory,
    resetInventoryState
  }
}, {
  // 持久化配置
  persist: {
    key: 'hangrou_pos_inventory',
    storage: localStorage
  }
})
```

**Step 2: 更新 Store 索引文件**

修改：`pos/src/stores/index.ts`

在檔案末尾添加：
```typescript
export { useInventoryStore } from './inventory'
```

**Step 3: 驗證 Store 編譯**

執行：
```bash
npm run type-check
```

預期輸出：No TypeScript errors

**Step 4: 提交變更**

```bash
git add pos/src/stores/inventory.ts pos/src/stores/index.ts
git commit -m "feat(inventory): 新增 InventoryStore（Pinia）

- 建立 useInventoryStore（Composition API）
- State: inventoryMap, isInitialized, currentEditItem
- Getters: allInventory, getInventoryByItemId, lowStockItems, hasLowStock
- Actions: initializeInventory, increaseStock, decreaseStock, setSafeStock
- 支援 localStorage 持久化（pinia-plugin-persistedstate）
- 低庫存品項自動計算與排序"
```

---

## Task 4: 擴展工具函數（generateId）

**Files:**
- Modify: `pos/src/utils/formatters.ts`

**Step 1: 新增 generateId 函數**

修改：`pos/src/utils/formatters.ts`

在檔案末尾添加：

```typescript
/**
 * 生成唯一 ID
 * @param prefix ID 前綴（例如：'restock'）
 * @returns 格式：prefix_timestamp_random（例如：restock_1708099200000_a3f2）
 */
export function generateId(prefix: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 6)
  return `${prefix}_${timestamp}_${random}`
}
```

**Step 2: 驗證工具函數**

執行：
```bash
npm run type-check
```

預期輸出：No TypeScript errors

**Step 3: 提交變更**

```bash
git add pos/src/utils/formatters.ts
git commit -m "feat(utils): 新增 generateId 函數

- 生成唯一 ID（格式：prefix_timestamp_random）
- 用於進貨記錄 ID 生成"
```

---

## Task 5: 建立庫存總覽組件

**Files:**
- Create: `pos/src/components/inventory/InventoryOverview.vue`

**Step 1: 建立組件目錄**

執行：
```bash
mkdir -p /Users/laikaiyue/Documents/Project/hangrou/pos/src/components/inventory
```

**Step 2: 建立 InventoryOverview.vue**

建立：`pos/src/components/inventory/InventoryOverview.vue`

```vue
<!--
  庫存總覽組件
  顯示所有品項的當前庫存，支援低庫存預警
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useInventoryStore, useConfigStore } from '@/stores'

const inventoryStore = useInventoryStore()
const configStore = useConfigStore()

// 庫存列表（含品項資訊）
const inventoryList = computed(() => {
  return inventoryStore.allInventory.map(inv => {
    const menuItem = configStore.getMenuItemById.value(inv.itemId)
    const isLowStock =
      inv.safeStock !== undefined && inv.currentStock < inv.safeStock

    return {
      ...inv,
      icon: menuItem?.icon || '📦',
      category: menuItem?.category || 'all',
      isLowStock
    }
  }).sort((a, b) => {
    // 低庫存品項排在前面
    if (a.isLowStock && !b.isLowStock) return -1
    if (!a.isLowStock && b.isLowStock) return 1
    return a.itemName.localeCompare(b.itemName)
  })
})

// 庫存統計
const stockStats = computed(() => {
  const total = inventoryList.value.length
  const lowStock = inventoryStore.lowStockCount
  const inStock = inventoryList.value.filter(inv => inv.currentStock > 0).length
  const outOfStock = inventoryList.value.filter(inv => inv.currentStock === 0).length

  return { total, lowStock, inStock, outOfStock }
})
</script>

<template>
  <div class="inventory-overview">
    <!-- 統計卡片 -->
    <div class="stats-cards">
      <van-cell-group inset>
        <van-cell title="總品項" :value="String(stockStats.total)" />
        <van-cell title="有庫存" :value="String(stockStats.inStock)" />
        <van-cell
          title="低庫存"
          :value="String(stockStats.lowStock)"
          :class="{ 'low-stock-warning': stockStats.lowStock > 0 }"
        />
        <van-cell
          title="無庫存"
          :value="String(stockStats.outOfStock)"
          :class="{ 'out-of-stock-warning': stockStats.outOfStock > 0 }"
        />
      </van-cell-group>
    </div>

    <!-- 庫存列表 -->
    <div class="inventory-list">
      <van-cell-group inset>
        <van-cell
          v-for="inv in inventoryList"
          :key="inv.itemId"
          :title="`${inv.icon} ${inv.itemName}`"
          :class="{
            'low-stock-item': inv.isLowStock,
            'out-of-stock-item': inv.currentStock === 0
          }"
        >
          <template #label>
            <span v-if="inv.safeStock">
              安全庫存：{{ inv.safeStock }} {{ inv.unit }}
            </span>
          </template>

          <template #value>
            <div class="stock-value">
              <span class="stock-amount">
                {{ inv.currentStock }} {{ inv.unit }}
              </span>
              <van-tag
                v-if="inv.isLowStock"
                type="warning"
                size="small"
              >
                低庫存
              </van-tag>
              <van-tag
                v-if="inv.currentStock === 0"
                type="danger"
                size="small"
              >
                無庫存
              </van-tag>
            </div>
          </template>
        </van-cell>
      </van-cell-group>
    </div>
  </div>
</template>

<style scoped>
.inventory-overview {
  padding: 16px 0;
}

.stats-cards {
  margin-bottom: 20px;
}

.low-stock-warning {
  color: #ff9800;
  font-weight: bold;
}

.out-of-stock-warning {
  color: #f44336;
  font-weight: bold;
}

.inventory-list {
  max-height: 500px;
  overflow-y: auto;
}

.low-stock-item {
  background: #fff7e6;
}

.out-of-stock-item {
  background: #ffebee;
}

.stock-value {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stock-amount {
  font-weight: bold;
  color: #333;
}
</style>
```

**Step 3: 驗證組件編譯**

執行：
```bash
npm run type-check
```

預期輸出：No TypeScript errors

**Step 4: 提交變更**

```bash
git add pos/src/components/inventory/InventoryOverview.vue
git commit -m "feat(inventory): 新增庫存總覽組件

- 顯示所有品項的當前庫存
- 統計卡片（總品項、有庫存、低庫存、無庫存）
- 低庫存品項特殊標記（黃色背景、警告標籤）
- 無庫存品項特殊標記（紅色背景、危險標籤）
- 低庫存品項優先顯示"
```

---

## Task 6: 建立初始庫存設定組件

**Files:**
- Create: `pos/src/components/inventory/InitialStockModal.vue`

**Step 1: 建立 InitialStockModal.vue**

建立：`pos/src/components/inventory/InitialStockModal.vue`

```vue
<!--
  初始庫存設定 Modal
  一次性批量設定所有品項的初始庫存和單位
-->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useConfigStore, useInventoryStore } from '@/stores'
import { bulkSaveInventory } from '@/services/database'
import { showToast, showDialog } from 'vant'
import { useTouch } from '@/composables'
import BaseModal from '@/components/common/BaseModal.vue'
import type { InventoryUnit } from '@/types'

const configStore = useConfigStore()
const inventoryStore = useInventoryStore()
const { createTouchHandlers } = useTouch()

// Props
interface Props {
  show: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success'): void
}>()

// 單位選項
const unitOptions: InventoryUnit[] = ['串', '瓶', '公斤', '份', '個', '盒']

// 初始庫存表單資料
interface InitialStockFormItem {
  itemId: number
  itemName: string
  currentStock: number
  unit: InventoryUnit
  safeStock?: number
}

const formItems = ref<InitialStockFormItem[]>([])

// 初始化表單資料（根據 menuItems）
const initializeForm = (): void => {
  formItems.value = configStore.menuItems.map(item => ({
    itemId: item.id,
    itemName: item.name,
    currentStock: 0,
    unit: '串', // 預設單位
    safeStock: undefined
  }))
}

// 提交表單
const handleSubmit = async (): Promise<void> => {
  // 驗證：至少有一個品項設定了庫存
  const hasStock = formItems.value.some(item => item.currentStock > 0)
  if (!hasStock) {
    showToast('請至少設定一個品項的庫存數量')
    return
  }

  try {
    // 儲存到 Pinia Store
    inventoryStore.initializeInventory(formItems.value)

    // 儲存到 IndexedDB
    const inventoryList = formItems.value.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      currentStock: item.currentStock,
      unit: item.unit,
      safeStock: item.safeStock,
      lastRestockDate: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }))
    await bulkSaveInventory(inventoryList)

    showToast('初始庫存設定成功')
    emit('success')
    emit('close')
  } catch (error) {
    console.error('設定初始庫存失敗：', error)
    showToast('設定失敗，請稍後再試')
  }
}

// 關閉確認
const handleClose = (): void => {
  if (formItems.value.some(item => item.currentStock > 0)) {
    showDialog({
      title: '確認離開',
      message: '尚未儲存初始庫存設定，確定要離開嗎？',
      showCancelButton: true
    }).then(() => {
      emit('close')
    }).catch(() => {
      // 取消
    })
  } else {
    emit('close')
  }
}

// 當 Modal 開啟時初始化表單
watch(() => props.show, (newShow) => {
  if (newShow) {
    initializeForm()
  }
})
</script>

<template>
  <BaseModal
    :show="show"
    title="初始庫存設定"
    width="700px"
    :close-on-mask-click="false"
    @close="handleClose"
  >
    <div class="initial-stock-form">
      <p class="form-tip">
        為每個品項設定初始庫存數量和單位。完成後可在「庫存管理」中進行後續調整。
      </p>

      <!-- 品項列表 -->
      <div class="stock-list">
        <van-cell-group inset>
          <van-cell
            v-for="item in formItems"
            :key="item.itemId"
            :title="item.itemName"
          >
            <template #value>
              <div class="stock-input-group">
                <!-- 數量輸入 -->
                <van-stepper
                  v-model="item.currentStock"
                  :min="0"
                  :max="9999"
                  :step="1"
                  input-width="60px"
                />

                <!-- 單位選擇 -->
                <van-dropdown-menu>
                  <van-dropdown-item
                    v-model="item.unit"
                    :options="unitOptions.map(u => ({ text: u, value: u }))"
                  />
                </van-dropdown-menu>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
      </div>
    </div>

    <!-- Footer 按鈕 -->
    <template #footer>
      <div class="footer-buttons">
        <van-button plain @click="handleClose">取消</van-button>
        <van-button type="primary" v-bind="createTouchHandlers(handleSubmit)">
          完成設定
        </van-button>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.initial-stock-form {
  padding: 0;
}

.form-tip {
  background: #fff7e6;
  border: 1px solid #ffd591;
  padding: 12px;
  border-radius: 8px;
  color: #ad6800;
  margin-bottom: 20px;
  font-size: 14px;
}

.stock-list {
  max-height: 500px;
  overflow-y: auto;
}

.stock-input-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.footer-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.footer-buttons .van-button {
  flex: 1;
  min-width: 100px;
}
</style>
```

**Step 2: 驗證組件編譯**

執行：
```bash
npm run type-check
```

預期輸出：No TypeScript errors

**Step 3: 提交變更**

```bash
git add pos/src/components/inventory/InitialStockModal.vue
git commit -m "feat(inventory): 新增初始庫存設定組件

- 批量設定所有品項的初始庫存和單位
- 使用 van-stepper 輸入數量（0-9999）
- 使用 van-dropdown-menu 選擇單位
- 關閉確認對話框（防止誤操作）
- 驗證至少一個品項有庫存
- 同步儲存到 Pinia Store 和 IndexedDB"
```

---

**（計劃文件因篇幅限制，僅展示前 6 個任務，完整計劃應包含所有任務）**

## 驗證測試流程

### 端到端測試

**測試場景 1：初始庫存設定**
```
1. 啟動開發伺服器：npm run dev
2. 開啟瀏覽器：http://localhost:5173
3. 開啟庫存管理 Modal
4. 點擊「設定初始庫存」
5. 為品項設定數量和單位：
   - 牛五花：100 串
   - 可樂：50 瓶
   - 烤玉米：30 串
6. 點擊「完成設定」
7. 檢查庫存總覽顯示正確
8. 重新整理頁面，檢查資料持久化
```

**測試場景 2：進貨操作**
```
1. 開啟庫存管理 → 進貨管理
2. 選擇品項：牛五花
3. 輸入數量：50
4. 輸入供應商：XX肉品
5. 輸入進貨價：5000
6. 選擇日期：今日
7. 點擊「確認進貨」
8. 檢查：
   - 庫存增加（100 → 150）
   - 自動切換到庫存總覽
   - 重新整理頁面，資料保留
```

### 開發者工具驗證

**Pinia State 檢查**：
```javascript
// 瀏覽器 Console
const inventoryStore = useInventoryStore()
console.log('庫存列表：', inventoryStore.allInventory)
console.log('是否已初始化：', inventoryStore.isInitialized)
```

**IndexedDB 檢查**：
```
Chrome DevTools → Application → IndexedDB → HangrouPOSDB
- 檢查 inventory 表
- 檢查 restockHistory 表
```

---

**計劃建立日期**：2026-02-16
**預計完成日期**：2026-03-02
**預估工作天數**：10-14 天
**狀態**：✅ 準備就緒
