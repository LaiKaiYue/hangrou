# 庫存系統重新規劃 - 實施計畫

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 為 POS 系統新增定時上下架、階段式售罄提示、每日限量管理功能，並整合結帳流程自動扣減庫存和累加今日已售。

**Architecture:**
- 擴展現有 Inventory 類型新增 4 個欄位（availableFrom, availableTo, dailyLimit, dailySold）
- 在 InventoryStore 新增今日已售相關方法（累加、重置）
- 在 InventoryService 擴展 processOrderStockDeduction() 函數整合結帳扣減
- 修改 MenuItem.vue 新增售罄判斷和徽章顯示

**Tech Stack:** Vue 3, TypeScript, Pinia, Vant 4, IndexedDB (Dexie.js)

---

## 階段 1：資料模型擴展

### Task 1.1: 擴展 Inventory 類型定義

**Files:**
- Modify: `pos/src/types/inventory.ts`

**Step 1: 讀取現有 Inventory 介面**

```bash
# 確認當前 Inventory 結構
cat pos/src/types/inventory.ts | grep -A 20 "export interface Inventory"
```

**Step 2: 新增 4 個欄位到 Inventory 介面**

在 Inventory 介面的最後（updatedAt 之後），新增以下欄位：

```typescript
export interface Inventory {
  itemId: number
  itemName: string
  currentStock: number
  unit: InventoryUnit
  safeStock?: number
  lastRestockDate?: string
  createdAt: string
  updatedAt: string

  // === 新增欄位 ===
  /** 可用開始日期（YYYY-MM-DD，可選） */
  availableFrom?: string

  /** 可用結束日期（YYYY-MM-DD，可選） */
  availableTo?: string

  /** 每日限量（可選，不填表示不限量） */
  dailyLimit?: number

  /** 今日已售（默認 0） */
  dailySold: number
}
```

**Step 3: 驗證 TypeScript 編譯**

```bash
cd pos
npm run type-check
```

Expected: 無 TypeScript 錯誤

**Step 4: 提交**

```bash
git add pos/src/types/inventory.ts
git commit -m "feat(inventory): 新增定時上下架和每日限量欄位

- 新增 availableFrom 和 availableTo 欄位（時間範圍控制）
- 新增 dailyLimit 欄位（每日限量設定）
- 新增 dailySold 欄位（今日已售追蹤）"
```

---

### Task 1.2: 更新 InitializeDefaultInventory 函數

**Files:**
- Modify: `pos/src/services/database.ts`

**Step 1: 找到 initializeDefaultInventory 函數**

```bash
grep -n "initializeDefaultInventory" pos/src/services/database.ts
```

**Step 2: 更新預設庫存資料結構**

在 `initializeDefaultInventory()` 函數中，為每個品項新增預設值：

```typescript
export async function initializeDefaultInventory(): Promise<void> {
  const now = new Date().toISOString()

  const defaultInventory: Inventory[] = [
    {
      itemId: 1,
      itemName: '牛五花',
      currentStock: 100,
      unit: '串',
      safeStock: 20,
      lastRestockDate: undefined,
      // === 新增欄位預設值 ===
      availableFrom: undefined,  // 不設定時間範圍
      availableTo: undefined,    // 不設定時間範圍
      dailyLimit: undefined,     // 不設定每日限量
      dailySold: 0,              // 預設今日已售為 0
      createdAt: now,
      updatedAt: now
    },
    // ... 其他 13 個品項都套用相同模式
  ]

  await db.inventory.bulkPut(defaultInventory)
}
```

**Step 3: 測試函數執行**

在瀏覽器 Console 測試：

```javascript
// 清空 IndexedDB 測試資料
await db.inventory.clear()

// 重新初始化
await initializeDefaultInventory()

// 檢查資料
const items = await db.inventory.toArray()
console.log('第一個品項：', items[0])
// 應該包含 dailySold: 0, dailyLimit: undefined 等欄位
```

**Step 4: 提交**

```bash
git add pos/src/services/database.ts
git commit -m "feat(inventory): 更新預設庫存資料包含新欄位

- 為所有預設品項新增 dailySold: 0
- 為所有預設品項新增 dailyLimit, availableFrom, availableTo: undefined
- 確保向後兼容性"
```

---

## 階段 2：核心邏輯實現

### Task 2.1: InventoryStore 新增 increaseDailySold 方法

**Files:**
- Modify: `pos/src/stores/inventory.ts`

**Step 1: 找到 InventoryStore 的 Actions 區塊**

```bash
grep -n "// Actions" pos/src/stores/inventory.ts
```

**Step 2: 新增 increaseDailySold 方法**

在 Actions 區塊末尾，return 語句之前新增：

```typescript
/**
 * 增加今日已售數量（結帳時調用）
 * @param itemId 品項 ID
 * @param quantity 銷售數量
 */
function increaseDailySold(itemId: number, quantity: number): void {
  const inventory = inventoryMap.value[itemId]
  if (!inventory) {
    console.warn(`品項 ${itemId} 不存在，無法累加今日已售`)
    return
  }

  // 直接累加（不做跨日檢測）
  inventory.dailySold += quantity
  inventory.updatedAt = new Date().toISOString()

  // 同步到 IndexedDB
  saveInventory(inventory)
}
```

**Step 3: 在 return 語句中匯出方法**

找到 return { ... } 區塊，新增：

```typescript
return {
  // State
  inventoryMap,
  // ... 其他現有的 state

  // Getters
  allInventory,
  // ... 其他現有的 getters

  // Actions
  initializeInventory,
  // ... 其他現有的 actions
  increaseDailySold,  // 新增
}
```

**Step 4: 測試方法**

在瀏覽器 Console 測試：

```javascript
const inventoryStore = useInventoryStore()

// 測試累加
console.log('累加前：', inventoryStore.getInventoryByItemId(1).dailySold)
inventoryStore.increaseDailySold(1, 5)
console.log('累加後：', inventoryStore.getInventoryByItemId(1).dailySold)
// 應該增加 5
```

**Step 5: 提交**

```bash
git add pos/src/stores/inventory.ts
git commit -m "feat(inventory): 新增 increaseDailySold 方法

- 結帳時用於累加今日已售數量
- 自動同步到 IndexedDB"
```

---

### Task 2.2: InventoryStore 新增 resetAllDailySold 方法

**Files:**
- Modify: `pos/src/stores/inventory.ts`

**Step 1: 在 increaseDailySold 之後新增 resetAllDailySold 方法**

```typescript
/**
 * 手動重置所有品項的今日銷售數量
 */
function resetAllDailySold(): void {
  Object.values(inventoryMap.value).forEach(inventory => {
    inventory.dailySold = 0
    inventory.updatedAt = new Date().toISOString()
  })

  // 批量同步到 IndexedDB
  bulkSaveInventory(Object.values(inventoryMap.value))
}
```

**Step 2: 在 return 語句中匯出方法**

```typescript
return {
  // ... 其他
  increaseDailySold,
  resetAllDailySold,  // 新增
}
```

**Step 3: 測試方法**

在瀏覽器 Console 測試：

```javascript
const inventoryStore = useInventoryStore()

// 先累加一些數值
inventoryStore.increaseDailySold(1, 10)
inventoryStore.increaseDailySold(2, 20)

console.log('重置前：', inventoryStore.getInventoryByItemId(1).dailySold) // 應該是 10
inventoryStore.resetAllDailySold()
console.log('重置後：', inventoryStore.getInventoryByItemId(1).dailySold) // 應該是 0
```

**Step 4: 提交**

```bash
git add pos/src/stores/inventory.ts
git commit -m "feat(inventory): 新增 resetAllDailySold 方法

- 管理員手動重置所有品項的今日已售
- 批量更新 IndexedDB"
```

---

### Task 2.3: InventoryStore 新增 resetDailySold 方法（單一品項）

**Files:**
- Modify: `pos/src/stores/inventory.ts`

**Step 1: 在 resetAllDailySold 之後新增 resetDailySold 方法**

```typescript
/**
 * 重置單一品項的今日銷售數量
 * @param itemId 品項 ID
 */
function resetDailySold(itemId: number): void {
  const inventory = inventoryMap.value[itemId]
  if (!inventory) {
    console.warn(`品項 ${itemId} 不存在，無法重置今日已售`)
    return
  }

  inventory.dailySold = 0
  inventory.updatedAt = new Date().toISOString()

  // 同步到 IndexedDB
  saveInventory(inventory)
}
```

**Step 2: 在 return 語句中匯出方法**

```typescript
return {
  // ... 其他
  increaseDailySold,
  resetAllDailySold,
  resetDailySold,  // 新增
}
```

**Step 3: 測試方法**

在瀏覽器 Console 測試：

```javascript
const inventoryStore = useInventoryStore()

inventoryStore.increaseDailySold(1, 15)
console.log('重置前：', inventoryStore.getInventoryByItemId(1).dailySold) // 15
inventoryStore.resetDailySold(1)
console.log('重置後：', inventoryStore.getInventoryByItemId(1).dailySold) // 0

// 驗證其他品項不受影響
console.log('品項 2：', inventoryStore.getInventoryByItemId(2).dailySold) // 應該保持原值
```

**Step 4: 提交**

```bash
git add pos/src/stores/inventory.ts
git commit -m "feat(inventory): 新增 resetDailySold 方法

- 重置單一品項的今日已售
- 不影響其他品項"
```

---

### Task 2.4: InventoryService 擴展 processOrderStockDeduction（關鍵！）

**Files:**
- Modify: `pos/src/services/InventoryService.ts`

**Step 1: 找到 processOrderStockDeduction 函數**

```bash
grep -n "processOrderStockDeduction" pos/src/services/InventoryService.ts
```

**Step 2: 在扣減庫存後新增累加今日已售的邏輯**

找到 `await inventoryStore.decreaseStock(item.itemId, item.qty)` 這一行，在其後新增：

```typescript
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

    // 3. 扣減實際庫存
    await inventoryStore.decreaseStock(item.itemId, item.qty)

    // 4. 【新增】累加今日已售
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
```

**Step 3: 測試結帳流程**

在 POS 系統中進行完整結帳測試：

1. 開啟 POS 系統
2. 加入品項到購物車（例如：牛五花 x 3）
3. 結帳並完成付款
4. 在瀏覽器 Console 檢查：

```javascript
const inventoryStore = useInventoryStore()
const inv = inventoryStore.getInventoryByItemId(1)
console.log('牛五花庫存：', inv.currentStock) // 應該減少 3
console.log('牛五花今日已售：', inv.dailySold) // 應該增加 3
```

**Step 4: 提交**

```bash
git add pos/src/services/InventoryService.ts
git commit -m "feat(inventory): 結帳時同步累加今日已售

- 擴展 processOrderStockDeduction() 函數
- 結帳成功後同時處理：扣減實際庫存 + 累加今日已售
- 確保庫存和每日限量追蹤一致"
```

---

## 階段 3：UI 組件更新

### Task 3.1: MenuItem 新增庫存相關判斷邏輯

**Files:**
- Modify: `pos/src/components/menu/MenuItem.vue`

**Step 1: 找到 script setup 區塊**

```bash
grep -n "<script setup" pos/src/components/menu/MenuItem.vue
```

**Step 2: 新增 InventoryStore 引用**

在 script 開頭新增：

```typescript
import { useInventoryStore } from '@/stores'

const inventoryStore = useInventoryStore()
```

**Step 3: 新增 inventory computed property**

```typescript
// 品項的庫存資訊
const inventory = computed(() => {
  return inventoryStore.getInventoryByItemId(props.item.id)
})
```

**Step 4: 新增 isAvailable computed property（時間範圍判斷）**

```typescript
// 判斷是否在可用時間範圍內
const isAvailable = computed(() => {
  if (!inventory.value) return true

  const { availableFrom, availableTo } = inventory.value
  if (!availableFrom && !availableTo) return true  // 未設定時間範圍

  const today = new Date().toISOString().split('T')[0]  // YYYY-MM-DD

  if (availableFrom && today < availableFrom) return false
  if (availableTo && today > availableTo) return false

  return true
})
```

**Step 5: 新增 isSoldOut computed property（售罄判斷）**

```typescript
// 判斷是否售罄（兩個條件）
const isSoldOut = computed(() => {
  if (!inventory.value) return false

  // 條件 1：實際庫存為 0
  if (inventory.value.currentStock === 0) return true

  // 條件 2：達到每日限量
  if (inventory.value.dailyLimit &&
      inventory.value.dailySold >= inventory.value.dailyLimit) {
    return true
  }

  return false
})
```

**Step 6: 新增 isLowStock computed property（低庫存判斷）**

```typescript
// 判斷是否低庫存
const isLowStock = computed(() => {
  if (!inventory.value || !inventory.value.safeStock) return false
  return (
    inventory.value.currentStock > 0 &&
    inventory.value.currentStock < inventory.value.safeStock &&
    !isSoldOut.value
  )
})
```

**Step 7: 新增 getSoldOutReason computed property（售罄原因）**

```typescript
// 售罄原因提示
const getSoldOutReason = computed(() => {
  if (!inventory.value) return '已售完'

  if (inventory.value.currentStock === 0) {
    return '已售完'
  }

  if (inventory.value.dailyLimit &&
      inventory.value.dailySold >= inventory.value.dailyLimit) {
    return '今日限量已售完'
  }

  return '已售完'
})
```

**Step 8: 提交**

```bash
git add pos/src/components/menu/MenuItem.vue
git commit -m "feat(menu): 新增品項庫存狀態判斷邏輯

- 新增時間範圍判斷（isAvailable）
- 新增售罄判斷（isSoldOut）
- 新增低庫存判斷（isLowStock）
- 新增售罄原因顯示（getSoldOutReason）"
```

---

### Task 3.2: MenuItem 新增徽章顯示和樣式

**Files:**
- Modify: `pos/src/components/menu/MenuItem.vue`

**Step 1: 更新 template 結構**

在現有的 `.menu-item` div 中新增 class 綁定和徽章元素：

```vue
<template>
  <div
    class="menu-item"
    :class="{
      'sold-out': isSoldOut,
      'low-stock': isLowStock,
      'unavailable': !isAvailable
    }"
    v-bind="createTouchHandlers(handleClick)"
  >
    <!-- 現有的品項內容 -->
    <div class="item-icon">{{ item.icon }}</div>
    <div class="item-info">
      <h3 class="item-name">{{ item.name }}</h3>
      <p class="item-desc">{{ item.desc }}</p>
      <div class="item-footer">
        <span class="item-price">NT$ {{ item.price }}</span>
      </div>
    </div>

    <!-- 【新增】售罄徽章（優先級最高） -->
    <div v-if="isSoldOut" class="stock-badge sold-out">
      {{ getSoldOutReason }}
    </div>
    <!-- 【新增】低庫存徽章 -->
    <div v-else-if="isLowStock && inventory" class="stock-badge low-stock">
      剩餘 {{ inventory.currentStock }} {{ inventory.unit }}
    </div>
    <!-- 【新增】不可用徽章（時間範圍外） -->
    <div v-else-if="!isAvailable" class="stock-badge unavailable">
      暫不供應
    </div>
  </div>
</template>
```

**Step 2: 新增 CSS 樣式**

在 `<style scoped>` 中新增：

```css
/* 不可用樣式 */
.menu-item.unavailable {
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(100%);
}

/* 售罄樣式 */
.menu-item.sold-out {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 低庫存樣式 */
.menu-item.low-stock {
  /* 保持原樣，只顯示徽章 */
}

/* 徽章共用樣式 */
.stock-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
  z-index: 10;
}

/* 售罄徽章 */
.stock-badge.sold-out {
  background: #ff4444;
  color: white;
}

/* 低庫存徽章 */
.stock-badge.low-stock {
  background: #ffaa00;
  color: white;
}

/* 不可用徽章 */
.stock-badge.unavailable {
  background: #999;
  color: white;
}
```

**Step 3: 更新 handleClick 邏輯（禁止點擊售罄品項）**

找到 handleClick 函數，添加判斷：

```typescript
const handleClick = (): void => {
  // 【新增】檢查是否不可用
  if (!isAvailable.value) {
    showToast('該品項目前不供應')
    return
  }

  // 【新增】檢查是否售罄
  if (isSoldOut.value) {
    showToast(getSoldOutReason.value)
    return
  }

  // 原有邏輯
  emit('click', props.item.id)
}
```

**Step 4: 手動測試徽章顯示**

在瀏覽器測試以下情境：

1. **正常品項**：無徽章，可點擊
2. **低庫存品項**：
   - 在 Console 設定：`inventoryStore.setStock(1, 5)` （假設安全庫存是 20）
   - 應該看到黃色「剩餘 5 串」徽章
3. **售罄品項（庫存為 0）**：
   - 在 Console 設定：`inventoryStore.setStock(1, 0)`
   - 應該看到紅色「已售完」徽章，灰階顯示，無法點擊
4. **售罄品項（達到限量）**：
   - 在 Console 設定：
     ```javascript
     const inv = inventoryStore.getInventoryByItemId(1)
     inv.dailyLimit = 50
     inv.dailySold = 50
     ```
   - 應該看到紅色「今日限量已售完」徽章

**Step 5: 提交**

```bash
git add pos/src/components/menu/MenuItem.vue
git commit -m "feat(menu): 新增品項狀態徽章和禁用樣式

- 新增售罄徽章（紅色，區分庫存和限量）
- 新增低庫存徽章（黃色，顯示剩餘數量）
- 新增不可用徽章（灰色，時間範圍外）
- 禁止點擊售罄和不可用品項"
```

---

## 階段 4：管理介面

### Task 4.1: InventoryOverview 新增今日已售統計

**Files:**
- Modify: `pos/src/components/inventory/InventoryOverview.vue`

**Step 1: 新增 totalDailySold computed property**

在 script 區塊新增：

```typescript
// 計算今日已售總數
const totalDailySold = computed(() => {
  return inventoryStore.allInventory.reduce(
    (sum, inv) => sum + (inv.dailySold || 0),
    0
  )
})
```

**Step 2: 在統計卡片中顯示今日已售**

找到 `.stats-cards` 區塊，新增一個統計卡片：

```vue
<div class="stats-cards">
  <van-cell title="總品項" :value="inventoryStore.allInventory.length" />
  <!-- ... 其他現有統計 ... -->

  <!-- 【新增】今日已售統計 -->
  <van-cell
    title="今日已售"
    :value="`${totalDailySold} 串`"
    :border="false"
  />
</div>
```

**Step 3: 在庫存列表中顯示每日限量資訊**

找到庫存列表的 van-cell，在 label 槽中新增限量資訊：

```vue
<van-cell v-for="item in sortedInventory" :key="item.itemId">
  <template #title>
    <span class="item-icon">{{ getItemIcon(item.itemId) }}</span>
    <span>{{ item.itemName }}</span>
  </template>

  <template #label>
    <div class="item-details">
      <!-- 現有的庫存顯示 -->
      <span>庫存：{{ item.currentStock }} {{ item.unit }}</span>

      <!-- 【新增】每日限量資訊 -->
      <span v-if="item.dailyLimit" class="daily-limit-info">
        限量：{{ item.dailyLimit }} / 已售：{{ item.dailySold }}
      </span>
    </div>
  </template>
</van-cell>
```

**Step 4: 新增樣式**

在 style 區塊新增：

```css
.daily-limit-info {
  margin-left: 12px;
  color: #ff6b35;
  font-weight: 500;
}
```

**Step 5: 提交**

```bash
git add pos/src/components/inventory/InventoryOverview.vue
git commit -m "feat(inventory): 新增今日已售統計顯示

- 統計卡片顯示今日已售總數
- 庫存列表顯示每日限量和已售資訊"
```

---

### Task 4.2: InventoryOverview 新增重置今日銷售按鈕

**Files:**
- Modify: `pos/src/components/inventory/InventoryOverview.vue`

**Step 1: 新增重置處理函數**

在 script 區塊新增：

```typescript
import { showConfirmDialog, showToast } from 'vant'

// 重置今日銷售
async function handleResetDailySold(): Promise<void> {
  try {
    await showConfirmDialog({
      title: '確認重置',
      message: '確定要重置所有品項的今日銷售數量嗎？此操作無法復原。',
      confirmButtonText: '確認重置',
      confirmButtonColor: '#ff6b35',
      cancelButtonText: '取消'
    })

    inventoryStore.resetAllDailySold()
    showToast('今日銷售數量已重置')
  } catch {
    // 用戶取消，不做任何操作
  }
}
```

**Step 2: 新增操作按鈕區塊**

在統計卡片和庫存列表之間新增：

```vue
<!-- 統計卡片 -->
<div class="stats-cards">
  <!-- ... -->
</div>

<!-- 【新增】操作按鈕區塊 -->
<div class="actions">
  <van-button
    type="warning"
    size="small"
    icon="replay"
    @click="handleResetDailySold"
  >
    🔄 重置今日銷售
  </van-button>
</div>

<!-- 庫存列表 -->
<div class="inventory-list">
  <!-- ... -->
</div>
```

**Step 3: 新增樣式**

在 style 區塊新增：

```css
.actions {
  margin: 16px 0;
  padding: 0 16px;
  display: flex;
  gap: 8px;
}
```

**Step 4: 測試重置功能**

在 POS 系統中測試：

1. 累加一些今日已售數量（透過結帳）
2. 檢查統計卡片顯示今日已售總數 > 0
3. 點擊「重置今日銷售」按鈕
4. 確認對話框顯示正確
5. 確認後，檢查今日已售歸零

在 Console 驗證：

```javascript
const inventoryStore = useInventoryStore()
inventoryStore.allInventory.forEach(inv => {
  console.log(`${inv.itemName}: dailySold = ${inv.dailySold}`) // 應該都是 0
})
```

**Step 5: 提交**

```bash
git add pos/src/components/inventory/InventoryOverview.vue
git commit -m "feat(inventory): 新增重置今日銷售按鈕

- 新增重置按鈕和確認對話框
- 重置所有品項的今日已售數量
- 提供明確的操作確認和回饋"
```

---

### Task 4.3: InitialStockModal 新增表單欄位

**Files:**
- Modify: `pos/src/components/inventory/InitialStockModal.vue`

**Step 1: 更新 formData 結構**

找到 formData ref 定義，為每個品項新增欄位：

```typescript
interface FormItem {
  itemId: number
  itemName: string
  initialStock: string
  unit: string
  safeStock: string
  // 【新增】
  dailyLimit: string
  availableFrom: string
  availableTo: string
}
```

**Step 2: 在表單中新增欄位**

在每個品項的表單區塊中，找到 safeStock 欄位後新增：

```vue
<!-- 安全庫存 -->
<van-field
  v-model.number="item.safeStock"
  label="安全庫存"
  type="digit"
  placeholder="選填"
/>

<!-- 【新增】每日限量 -->
<van-field
  v-model.number="item.dailyLimit"
  label="每日限量"
  type="digit"
  placeholder="選填，不填表示不限量"
/>

<!-- 【新增】可用開始日期 -->
<van-field
  v-model="item.availableFrom"
  label="可用開始日期"
  type="date"
  placeholder="選填，不填表示永久有效"
/>

<!-- 【新增】可用結束日期 -->
<van-field
  v-model="item.availableTo"
  label="可用結束日期"
  type="date"
  placeholder="選填，不填表示永久有效"
/>
```

**Step 3: 更新提交邏輯**

找到 handleSubmit 函數，更新 Inventory 物件建立邏輯：

```typescript
const inventory: Inventory = {
  itemId: item.itemId,
  itemName: item.itemName,
  currentStock: Number(item.initialStock),
  unit: item.unit as InventoryUnit,
  safeStock: item.safeStock ? Number(item.safeStock) : undefined,
  // 【新增】
  dailyLimit: item.dailyLimit ? Number(item.dailyLimit) : undefined,
  dailySold: 0,  // 初始值為 0
  availableFrom: item.availableFrom || undefined,
  availableTo: item.availableTo || undefined,
  createdAt: now,
  updatedAt: now
}
```

**Step 4: 測試表單**

在 POS 系統中測試：

1. 開啟初始庫存設定 Modal
2. 為一個品項設定：
   - 每日限量：50
   - 可用開始日期：2026-05-01
   - 可用結束日期：2026-09-30
3. 提交表單
4. 在 Console 檢查：
   ```javascript
   const inv = inventoryStore.getInventoryByItemId(1)
   console.log('每日限量：', inv.dailyLimit)  // 50
   console.log('可用範圍：', inv.availableFrom, '~', inv.availableTo)
   ```

**Step 5: 提交**

```bash
git add pos/src/components/inventory/InitialStockModal.vue
git commit -m "feat(inventory): 初始庫存表單新增限量和時間欄位

- 新增每日限量欄位
- 新增可用日期範圍欄位
- 更新表單提交邏輯包含新欄位"
```

---

### Task 4.4: EditMenuItemModal 新增表單欄位

**Files:**
- Modify: `pos/src/components/modals/EditMenuItemModal.vue`

**Step 1: 更新 formData 結構**

找到 formData ref 定義，新增欄位：

```typescript
const formData = ref({
  name: '',
  price: '',
  icon: '',
  desc: '',
  currentStock: '',
  safeStock: '',
  adjustReason: '',
  // 【新增】
  dailyLimit: '',
  availableFrom: '',
  availableTo: ''
})
```

**Step 2: 在 openModal 中載入新欄位值**

找到 openModal 函數（或 watch props.item），更新初始化邏輯：

```typescript
if (inventory.value) {
  formData.value = {
    // ... 現有欄位
    currentStock: String(inventory.value.currentStock),
    safeStock: inventory.value.safeStock ? String(inventory.value.safeStock) : '',
    adjustReason: '',
    // 【新增】
    dailyLimit: inventory.value.dailyLimit ? String(inventory.value.dailyLimit) : '',
    availableFrom: inventory.value.availableFrom || '',
    availableTo: inventory.value.availableTo || ''
  }
}
```

**Step 3: 在表單中新增欄位**

在庫存資訊區塊中，新增欄位：

```vue
<!-- 庫存資訊 -->
<van-cell-group inset title="庫存資訊" v-if="inventory">
  <!-- 現有欄位：當前庫存、安全庫存、調整原因 -->

  <!-- 【新增】每日限量 -->
  <van-field
    v-model.number="formData.dailyLimit"
    label="每日限量"
    type="digit"
    placeholder="選填，不填表示不限量"
  />

  <!-- 【新增】可用日期範圍 -->
  <van-field
    v-model="formData.availableFrom"
    label="可用開始日期"
    type="date"
    placeholder="選填，不填表示永久有效"
  />

  <van-field
    v-model="formData.availableTo"
    label="可用結束日期"
    type="date"
    placeholder="選填，不填表示永久有效"
  />
</van-cell-group>
```

**Step 4: 更新提交邏輯**

找到 handleSubmit 函數，更新庫存欄位保存邏輯：

```typescript
// 更新庫存資訊（如果有變更）
if (inventory.value) {
  const updates: Partial<Inventory> = {}

  // 安全庫存
  const newSafeStock = formData.value.safeStock ? Number(formData.value.safeStock) : undefined
  if (newSafeStock !== inventory.value.safeStock) {
    updates.safeStock = newSafeStock
  }

  // 【新增】每日限量
  const newDailyLimit = formData.value.dailyLimit ? Number(formData.value.dailyLimit) : undefined
  if (newDailyLimit !== inventory.value.dailyLimit) {
    updates.dailyLimit = newDailyLimit
  }

  // 【新增】可用日期範圍
  if (formData.value.availableFrom !== (inventory.value.availableFrom || '')) {
    updates.availableFrom = formData.value.availableFrom || undefined
  }
  if (formData.value.availableTo !== (inventory.value.availableTo || '')) {
    updates.availableTo = formData.value.availableTo || undefined
  }

  // 如果有任何變更，更新 IndexedDB
  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString()
    await saveInventory({ ...inventory.value, ...updates })
  }
}
```

**Step 5: 測試表單**

在 POS 系統中測試：

1. 開啟菜單管理，選擇一個品項
2. 點擊編輯按鈕
3. 修改每日限量、可用日期範圍
4. 提交表單
5. 重新開啟編輯，檢查欄位值是否正確載入
6. 在 Console 驗證：
   ```javascript
   const inv = inventoryStore.getInventoryByItemId(1)
   console.log('每日限量：', inv.dailyLimit)
   console.log('可用範圍：', inv.availableFrom, '~', inv.availableTo)
   ```

**Step 6: 提交**

```bash
git add pos/src/components/modals/EditMenuItemModal.vue
git commit -m "feat(menu): 編輯品項表單新增限量和時間欄位

- 新增每日限量欄位
- 新增可用日期範圍欄位
- 支援讀取和保存新欄位值"
```

---

## 階段 5：端到端測試與文檔

### Task 5.1: 完整功能測試

**Files:**
- None (manual testing)

**測試清單**：

#### 1. 定時上下架測試

```bash
# 測試步驟
1. 開啟菜單管理 → 編輯「可樂」品項
2. 設定可用開始日期：2026-05-01
3. 設定可用結束日期：2026-09-30
4. 保存

# 驗證（當前日期在範圍內）
- 主選單：「可樂」正常顯示，可點擊

# 驗證（當前日期在範圍外 - 需手動調整系統時間或等待）
- 主選單：「可樂」顯示「暫不供應」徽章，灰階，無法點擊
```

#### 2. 階段式售罄提示測試

```javascript
// 在 Console 執行測試
const inventoryStore = useInventoryStore()

// 測試 1：正常狀態
inventoryStore.setStock(1, 100)
// 預期：主選單品項正常顯示，無徽章

// 測試 2：低庫存
inventoryStore.setStock(1, 10)  // 假設安全庫存是 20
// 預期：主選單品項顯示黃色「剩餘 10 串」徽章

// 測試 3：售罄（庫存為 0）
inventoryStore.setStock(1, 0)
// 預期：主選單品項顯示紅色「已售完」徽章，灰階，無法點擊

// 測試 4：售罄（達到限量）
const inv = inventoryStore.getInventoryByItemId(1)
inv.dailyLimit = 50
inv.dailySold = 50
inventoryStore.saveInventory(inv)
// 預期：主選單品項顯示紅色「今日限量已售完」徽章，灰階，無法點擊
```

#### 3. 每日限量管理測試

```bash
# 測試步驟
1. 開啟庫存管理 → 編輯「牛五花」
2. 設定每日限量：50
3. 設定當前庫存：200
4. 保存

# 驗證 1：結帳累加今日已售
- 加入「牛五花 x 30」到購物車
- 結帳完成
- 開啟庫存管理，檢查「牛五花」：
  - 庫存：170（200 - 30）
  - 今日已售：30

# 驗證 2：達到限量後售罄
- 再加入「牛五花 x 20」到購物車
- 結帳完成
- 開啟庫存管理，檢查「牛五花」：
  - 庫存：150（170 - 20）
  - 今日已售：50
- 回到主選單，檢查「牛五花」：
  - 顯示紅色「今日限量已售完」徽章
  - 無法點擊
  - 實際庫存還有 150 串

# 驗證 3：重置今日銷售
- 開啟庫存管理
- 點擊「重置今日銷售」按鈕
- 確認對話框，點擊「確認重置」
- 檢查「牛五花」：
  - 今日已售：0
- 回到主選單，檢查「牛五花」：
  - 徽章消失，重新可點擊
```

#### 4. 結帳整合測試

```bash
# 測試步驟
1. 設定「豬肋排」：庫存 100，每日限量 30
2. 加入「豬肋排 x 15」到購物車
3. 結帳完成

# 驗證 Console
const inventoryStore = useInventoryStore()
const inv = inventoryStore.getInventoryByItemId(4)
console.log('庫存：', inv.currentStock)  // 應該是 85（100 - 15）
console.log('今日已售：', inv.dailySold)  // 應該是 15

# 驗證 IndexedDB
const dbInv = await db.inventory.get(4)
console.log('DB 庫存：', dbInv.currentStock)  // 應該是 85
console.log('DB 今日已售：', dbInv.dailySold)  // 應該是 15
```

**測試完成後記錄**：

```bash
# 建立測試報告
cat > pos/docs/INVENTORY-REPLAN-TESTING.md << 'EOF'
# 庫存系統重新規劃 - 測試報告

## 測試日期
2026-02-17

## 測試項目

### ✅ 1. 定時上下架
- 時間範圍內品項正常顯示
- 時間範圍外品項顯示「暫不供應」徽章並禁用

### ✅ 2. 階段式售罄提示
- 正常狀態：無徽章
- 低庫存狀態：黃色徽章顯示剩餘數量
- 售罄狀態（庫存 0）：紅色「已售完」徽章
- 售罄狀態（達到限量）：紅色「今日限量已售完」徽章

### ✅ 3. 每日限量管理
- 結帳時正確累加今日已售
- 達到限量後顯示售罄，實際庫存保留
- 手動重置功能正常運作

### ✅ 4. 結帳整合
- 結帳時同步扣減實際庫存
- 結帳時同步累加今日已售
- 庫存變更日誌正確記錄

## 測試環境
- 瀏覽器：Chrome
- 設備：iPad
- Node.js：v24.13.1
EOF

git add pos/docs/INVENTORY-REPLAN-TESTING.md
git commit -m "docs: 新增庫存系統重新規劃測試報告"
```

---

### Task 5.2: 更新文檔

**Files:**
- Modify: `pos/docs/spec.md`
- Modify: `pos/docs/task.md`
- Modify: `CLAUDE.md`

**Step 1: 更新 spec.md 功能規格**

在「庫存管理」章節新增：

```markdown
#### Phase 2.5：庫存系統重新規劃（2026-02-17 完成）

**定時上下架（啟用時間）**
- 品項可設定可用日期範圍（availableFrom ~ availableTo）
- 範圍外自動顯示「暫不供應」徽章並禁止點擊
- 保留手動上下架功能（active 欄位）

**階段式售罄提示**
- 階段 1（正常）：庫存充足，正常顯示
- 階段 2（低庫存）：currentStock < safeStock，顯示黃色「剩餘 X 串」徽章
- 階段 3（售罄）：currentStock = 0 或 dailySold >= dailyLimit，顯示紅色售罄徽章並禁用

**每日限量管理（獨立追蹤）**
- 實際庫存（currentStock）：正常扣減
- 每日限量（dailyLimit）：可選設定
- 今日已售（dailySold）：結帳時自動累加
- 手動重置：管理員控制重置時機

**結帳整合**
- 結帳成功後自動扣減實際庫存
- 結帳成功後自動累加今日已售
- 記錄庫存變更日誌
```

**Step 2: 更新 task.md 進度追蹤**

```markdown
### Week 7+：庫存系統重新規劃（2026-02-17 完成）

✅ **資料模型擴展**
- Inventory 類型新增 4 個欄位
- InitializeDefaultInventory 更新預設值

✅ **核心邏輯實現**
- InventoryStore 新增 increaseDailySold() 方法
- InventoryStore 新增 resetAllDailySold() 方法
- InventoryStore 新增 resetDailySold() 方法
- InventoryService 擴展 processOrderStockDeduction() 函數

✅ **UI 組件更新**
- MenuItem 新增售罄、低庫存、不可用判斷邏輯
- MenuItem 新增徽章顯示和樣式

✅ **管理介面**
- InventoryOverview 新增今日已售統計
- InventoryOverview 新增重置今日銷售按鈕
- InitialStockModal 新增表單欄位
- EditMenuItemModal 新增表單欄位

✅ **測試與文檔**
- 完整功能測試
- 測試報告
- 文檔更新
```

**Step 3: 更新 CLAUDE.md 專案狀態**

在「當前進度」章節更新：

```markdown
- ✅ **庫存管理系統完成（Phase 1）**- Week 7 完成（2026-02-17）
- ✅ **庫存系統重新規劃完成（Phase 2.5）**- 2026-02-17 完成
  - 定時上下架（啟用時間）
  - 階段式售罄提示
  - 每日限量管理（獨立追蹤）
  - 結帳整合（自動扣減庫存 + 累加今日已售）
  - 手動重置功能
```

**Step 4: 提交文檔更新**

```bash
git add pos/docs/spec.md pos/docs/task.md CLAUDE.md
git commit -m "docs: 更新庫存系統重新規劃完成狀態

- 更新 spec.md 功能規格
- 更新 task.md 進度追蹤
- 更新 CLAUDE.md 專案狀態"
```

---

## 🎉 實施計畫完成

計畫已完成並保存到 `pos/docs/plans/2026-02-17-inventory-system-replan.md`。

### 📊 預估時間總結

- **階段 1**：資料模型擴展（2 tasks，~1 小時）
- **階段 2**：核心邏輯實現（4 tasks，~2 小時）
- **階段 3**：UI 組件更新（2 tasks，~1.5 小時）
- **階段 4**：管理介面（4 tasks，~2 小時）
- **階段 5**：測試與文檔（2 tasks，~1.5 小時）

**總計**：20 tasks，約 8 小時（1 個工作天）

### 🔑 關鍵檔案

- `pos/src/types/inventory.ts` - 擴展 Inventory 介面
- `pos/src/stores/inventory.ts` - 新增今日已售相關方法
- `pos/src/services/InventoryService.ts` - 擴展結帳扣減函數（關鍵！）
- `pos/src/components/menu/MenuItem.vue` - 售罄判斷和徽章顯示
- `pos/src/components/inventory/InventoryOverview.vue` - 統計和重置按鈕

---

## 執行選項

計畫完成！現在有兩種執行方式：

**1. Subagent-Driven（本次對話）**
- 我會為每個 task 調度新的 subagent
- 每個 task 完成後進行代碼審查
- 快速迭代，保持互動

**2. Parallel Session（獨立對話）**
- 開啟新的對話會話
- 使用 executing-plans skill 批次執行
- 在檢查點進行審查

您希望選擇哪種方式？
