# 庫存管理系統 Phase 2 實作計劃

> **For Claude:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task.

**Goal:** 實現完整的庫存自動化、預警強化、批次盤點和動態菜單管理

**Architecture:** 服務層架構，分離狀態管理和業務邏輯。新增 InventoryService 和 MenuService（可選），擴展 IndexedDB 到版本 3，新增兩個表（stockChangeLogs、stocktake Records），整合自動扣減到結帳流程。

**Tech Stack:** Vue 3, TypeScript, Pinia, Vant 4, Dexie.js (IndexedDB wrapper)

**設計文件參考:** `docs/plans/2026-02-17-inventory-phase2-design.md`

---

## 階段 1：基礎架構（預估 1-2 天）

### Task 1: 新增 IndexedDB 類型定義

**Files:**
- Modify: `pos/src/types/inventory.ts:120-end`
- Create: None (extend existing file)

**Step 1: 新增 StockChangeLog 介面**

在 `pos/src/types/inventory.ts` 最後添加：

```typescript
/**
 * 庫存變更日誌
 */
export interface StockChangeLog {
  /** 主鍵：log_timestamp_random */
  id: string;
  /** 品項 ID */
  itemId: number;
  /** 品項名稱 */
  itemName: string;
  /** 變更類型 */
  changeType: 'restock' | 'sale' | 'stocktake' | 'adjustment' | 'wastage';
  /** 變更數量（正數=增加，負數=減少） */
  quantityChange: number;
  /** 變更前庫存 */
  stockBefore: number;
  /** 變更後庫存 */
  stockAfter: number;
  /** 關聯 ID（訂單號/進貨ID/盤點ID） */
  relatedId?: string;
  /** 原因說明 */
  reason?: string;
  /** 建立時間 */
  createdAt: string;
  /** 營業日期 */
  businessDate: string;
}

/**
 * 庫存變更日誌查詢選項
 */
export interface StockChangeLogQuery {
  /** 品項 ID */
  itemId?: number;
  /** 變更類型 */
  changeType?: StockChangeLog['changeType'];
  /** 開始日期 */
  startDate?: string;
  /** 結束日期 */
  endDate?: string;
}
```

**Step 2: 新增 StocktakeRecord 介面**

繼續在同一文件添加：

```typescript
/**
 * 盤點品項
 */
export interface StocktakeItem {
  /** 品項 ID */
  itemId: number;
  /** 品項名稱 */
  itemName: string;
  /** 系統庫存 */
  systemStock: number;
  /** 實際盤點數量 */
  actualStock: number;
  /** 差異 */
  difference: number;
  /** 差異原因 */
  reason?: string;
}

/**
 * 盤點記錄
 */
export interface StocktakeRecord {
  /** 主鍵：stocktake_timestamp_random */
  id: string;
  /** 盤點日期 */
  stocktakeDate: string;
  /** 盤點品項明細 */
  items: Array<{
    itemId: number;
    itemName: string;
    systemStock: number;
    actualStock: number;
    difference: number;
    reason?: string;
  }>;
  /** 總差異數量 */
  totalDifference: number;
  /** 盤點備註 */
  note?: string;
  /** 建立時間 */
  createdAt: string;
}
```

**Step 3: 確認編譯無誤**

Run: `cd pos && npm run build`
Expected: 編譯成功，無 TypeScript 錯誤

**Step 4: Commit**

```bash
cd pos
git add src/types/inventory.ts
git commit -m "feat(inventory): 新增 StockChangeLog 和 StocktakeRecord 類型定義"
```

---

### Task 2: 升級 IndexedDB Schema 到版本 3

**Files:**
- Modify: `pos/src/services/database.ts:1-80`

**Step 1: 在 HangrouPOSDatabase 類別中新增 Table 宣告**

在 `database.ts` 的 `HangrouPOSDatabase` 類別中，找到現有的 Table 宣告（約第 10 行），在 `restockHistory` 下方添加：

```typescript
class HangrouPOSDatabase extends Dexie {
  inventory!: Table<Inventory, number>;
  restockHistory!: Table<RestockRecord, string>;
  // 新增以下兩行
  stockChangeLogs!: Table<StockChangeLog, string>;
  stocktakeRecords!: Table<StocktakeRecord, string>;

  constructor() {
    // ...
  }
}
```

**Step 2: 升級版本號並新增表定義**

在 `constructor()` 中，找到現有的 `this.version(2).stores({...})`，在其後添加版本 3：

```typescript
constructor() {
  super('HangrouPOSDB');

  // 保留版本 1 和版本 2 的定義...

  // 升級到版本 3
  this.version(3).stores({
    inventory: 'itemId, currentStock, lastRestockDate, *unit',
    restockHistory: 'id, itemId, restockDate, supplierName, createdAt',
    stockChangeLogs: 'id, itemId, changeType, createdAt, businessDate, relatedId',
    stocktakeRecords: 'id, stocktakeDate, createdAt'
  });
}
```

**Step 3: 匯入新類型**

在 `database.ts` 文件頂部的 import 中添加：

```typescript
import type {
  Inventory,
  RestockRecord,
  RestockQueryOptions,
  StockChangeLog,      // 新增
  StockChangeLogQuery, // 新增
  StocktakeRecord      // 新增
} from '@/types/inventory';
```

**Step 4: 測試 IndexedDB 升級**

Run: `cd pos && npm run dev`
Expected: 應用啟動，打開開發者工具 → Application → IndexedDB → HangrouPOSDB，確認版本為 3，有 stockChangeLogs 和 stocktakeRecords 表

**Step 5: Commit**

```bash
git add src/services/database.ts
git commit -m "feat(database): 升級 IndexedDB 到版本 3，新增 stockChangeLogs 和 stocktakeRecords 表"
```

---

### Task 3: 新增 IndexedDB CRUD 函數（stockChangeLogs）

**Files:**
- Modify: `pos/src/services/database.ts:end`

**Step 1: 新增 addStockChangeLog 函數**

在 `database.ts` 文件末尾（export 前）添加：

```typescript
/**
 * 新增庫存變更日誌
 */
export async function addStockChangeLog(log: StockChangeLog): Promise<void> {
  try {
    await db.stockChangeLogs.add(log);
  } catch (error) {
    console.error('新增庫存變更日誌失敗：', error);
    throw error;
  }
}

/**
 * 查詢庫存變更日誌
 */
export async function queryStockChangeLogs(
  options: StockChangeLogQuery = {}
): Promise<StockChangeLog[]> {
  try {
    let collection = db.stockChangeLogs.toCollection();

    // 篩選品項
    if (options.itemId !== undefined) {
      collection = db.stockChangeLogs.where('itemId').equals(options.itemId);
    }

    // 篩選變更類型
    if (options.changeType) {
      collection = collection.filter(log => log.changeType === options.changeType);
    }

    // 篩選日期範圍
    if (options.startDate || options.endDate) {
      collection = collection.filter(log => {
        if (options.startDate && log.createdAt < options.startDate) return false;
        if (options.endDate && log.createdAt > options.endDate) return false;
        return true;
      });
    }

    // 按時間降序排序
    const logs = await collection.reverse().sortBy('createdAt');
    return logs;
  } catch (error) {
    console.error('查詢庫存變更日誌失敗：', error);
    throw error;
  }
}
```

**Step 2: 測試查詢函數**

在瀏覽器 Console 測試：

```javascript
// 測試新增
const testLog = {
  id: 'log_' + Date.now(),
  itemId: 1,
  itemName: '測試品項',
  changeType: 'adjustment',
  quantityChange: 10,
  stockBefore: 0,
  stockAfter: 10,
  reason: '測試',
  createdAt: new Date().toISOString(),
  businessDate: '2026-02-17'
};
await addStockChangeLog(testLog);

// 測試查詢
const logs = await queryStockChangeLogs({ itemId: 1 });
console.log(logs);
```

Expected: 成功新增並查詢到記錄

**Step 3: Commit**

```bash
git add src/services/database.ts
git commit -m "feat(database): 新增 stockChangeLogs CRUD 函數"
```

---

### Task 4: 新增 IndexedDB CRUD 函數（stocktakeRecords）

**Files:**
- Modify: `pos/src/services/database.ts:end`

**Step 1: 新增 addStocktakeRecord 函數**

在 `database.ts` 末尾繼續添加：

```typescript
/**
 * 新增盤點記錄
 */
export async function addStocktakeRecord(record: StocktakeRecord): Promise<void> {
  try {
    await db.stocktakeRecords.add(record);
  } catch (error) {
    console.error('新增盤點記錄失敗：', error);
    throw error;
  }
}

/**
 * 查詢盤點記錄
 */
export async function getStocktakeRecords(
  options: { startDate?: string; endDate?: string } = {}
): Promise<StocktakeRecord[]> {
  try {
    let collection = db.stocktakeRecords.toCollection();

    // 篩選日期範圍
    if (options.startDate || options.endDate) {
      collection = collection.filter(record => {
        if (options.startDate && record.stocktakeDate < options.startDate) return false;
        if (options.endDate && record.stocktakeDate > options.endDate) return false;
        return true;
      });
    }

    // 按盤點日期降序排序
    const records = await collection.reverse().sortBy('stocktakeDate');
    return records;
  } catch (error) {
    console.error('查詢盤點記錄失敗：', error);
    throw error;
  }
}
```

**Step 2: 測試查詢函數**

在瀏覽器 Console 測試：

```javascript
// 測試新增
const testRecord = {
  id: 'stocktake_' + Date.now(),
  stocktakeDate: '2026-02-17',
  items: [
    {
      itemId: 1,
      itemName: '牛五花',
      systemStock: 100,
      actualStock: 95,
      difference: -5,
      reason: '測試盤點'
    }
  ],
  totalDifference: -5,
  note: '測試',
  createdAt: new Date().toISOString()
};
await addStocktakeRecord(testRecord);

// 測試查詢
const records = await getStocktakeRecords();
console.log(records);
```

Expected: 成功新增並查詢到記錄

**Step 3: Commit**

```bash
git add src/services/database.ts
git commit -m "feat(database): 新增 stocktakeRecords CRUD 函數"
```

---

### Task 5: 創建 InventoryService

**Files:**
- Create: `pos/src/services/InventoryService.ts`

**Step 1: 創建文件並新增骨架**

創建 `pos/src/services/InventoryService.ts`：

```typescript
/**
 * 庫存業務邏輯服務
 */

import { useInventoryStore } from '@/stores';
import { addStockChangeLog, addStocktakeRecord } from './database';
import { generateId } from '@/utils/formatters';
import type {
  Order,
  StockChangeLog,
  StocktakeItem,
  StocktakeRecord
} from '@/types';

/**
 * 處理訂單庫存扣減
 * @param order 訂單物件
 */
export async function processOrderStockDeduction(order: Order): Promise<void> {
  // 待實作
}

/**
 * 記錄庫存變更日誌
 * @param log 變更日誌物件（不含 id 和 createdAt）
 */
export async function logStockChange(
  log: Omit<StockChangeLog, 'id' | 'createdAt'>
): Promise<void> {
  // 待實作
}

/**
 * 提交盤點結果
 * @param data 盤點資料
 */
export async function submitStocktake(data: {
  stocktakeDate: string;
  items: StocktakeItem[];
  note?: string;
}): Promise<void> {
  // 待實作
}
```

**Step 2: 實作 logStockChange 函數**

```typescript
export async function logStockChange(
  log: Omit<StockChangeLog, 'id' | 'createdAt'>
): Promise<void> {
  const logRecord: StockChangeLog = {
    id: generateId('log'),
    ...log,
    createdAt: new Date().toISOString()
  };

  await addStockChangeLog(logRecord);
}
```

**Step 3: 實作 processOrderStockDeduction 函數**

```typescript
export async function processOrderStockDeduction(order: Order): Promise<void> {
  const inventoryStore = useInventoryStore();
  const businessDate = order.businessDate;

  for (const item of order.items) {
    // 1. 檢查品項是否有庫存管理
    const inventory = inventoryStore.getInventoryByItemId(item.itemId);
    if (!inventory) {
      console.warn(`品項 ${item.menuItem.name} 未啟用庫存管理，跳過扣減`);
      continue;
    }

    // 2. 記錄變更前庫存
    const stockBefore = inventory.currentStock;

    // 3. 扣減庫存
    await inventoryStore.decreaseStock(item.itemId, item.qty);

    // 4. 計算變更後庫存
    const stockAfter = stockBefore - item.qty;

    // 5. 記錄變更日誌
    await logStockChange({
      itemId: item.itemId,
      itemName: item.menuItem.name,
      changeType: 'sale',
      quantityChange: -item.qty,
      stockBefore,
      stockAfter,
      relatedId: order.orderNumber,
      businessDate
    });
  }
}
```

**Step 4: 確認編譯無誤**

Run: `cd pos && npm run build`
Expected: 編譯成功

**Step 5: Commit**

```bash
git add src/services/InventoryService.ts
git commit -m "feat(service): 創建 InventoryService，實作自動扣減和日誌記錄"
```

---

### Task 6: 實作 submitStocktake 函數

**Files:**
- Modify: `pos/src/services/InventoryService.ts:40-80`

**Step 1: 實作 submitStocktake 函數**

在 `InventoryService.ts` 中完成 `submitStocktake` 函數：

```typescript
export async function submitStocktake(data: {
  stocktakeDate: string;
  items: StocktakeItem[];
  note?: string;
}): Promise<void> {
  const inventoryStore = useInventoryStore();
  const stocktakeId = generateId('stocktake');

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
  };

  // 2. 儲存盤點記錄
  await addStocktakeRecord(record);

  // 3. 更新庫存 + 記錄變更日誌
  for (const item of data.items) {
    if (item.difference === 0) continue; // 無差異，跳過

    // 更新庫存
    await inventoryStore.setStock(item.itemId, item.actualStock);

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
    });
  }
}
```

**Step 2: 確認編譯無誤**

Run: `npm run build`
Expected: 編譯成功

**Step 3: Commit**

```bash
git add src/services/InventoryService.ts
git commit -m "feat(service): 實作 submitStocktake 盤點功能"
```

---

### Task 7: 擴展 InventoryStore（新增 setStock 方法）

**Files:**
- Modify: `pos/src/stores/inventory.ts:60-80`

**Step 1: 在 InventoryStore 中新增 setStock 方法**

找到 `inventory.ts` 中的 `increaseStock` 和 `decreaseStock` 方法，在其後添加：

```typescript
/**
 * 直接設定庫存數量（用於盤點）
 * @param itemId 品項 ID
 * @param quantity 新的庫存數量
 */
function setStock(itemId: number, quantity: number): void {
  const inventory = inventoryMap.value[itemId];
  if (!inventory) {
    console.warn(`品項 ID ${itemId} 不存在於庫存中`);
    return;
  }

  // 更新庫存數量
  inventory.currentStock = quantity;
  inventory.updatedAt = new Date().toISOString();

  // 同步到 IndexedDB
  saveInventory(inventory);
}
```

**Step 2: 將 setStock 加入 return 語句**

在 `defineStore` 的 `return` 中添加 `setStock`：

```typescript
return {
  // ... 現有的屬性和方法
  increaseStock,
  decreaseStock,
  setStock,  // 新增
  // ...
};
```

**Step 3: 確認編譯無誤**

Run: `npm run build`
Expected: 編譯成功

**Step 4: Commit**

```bash
git add src/stores/inventory.ts
git commit -m "feat(store): InventoryStore 新增 setStock 方法"
```

---

## 階段 2：自動扣減與結帳整合（預估 1 天）

### Task 8: 整合自動扣減到 CheckoutModal

**Files:**
- Modify: `pos/src/components/modals/CheckoutModal.vue:100-150`

**Step 1: 匯入 InventoryService**

在 `CheckoutModal.vue` 的 `<script setup>` 區塊頂部添加 import：

```typescript
import { processOrderStockDeduction } from '@/services/InventoryService';
```

**Step 2: 在 handlePayment() 函數中添加自動扣減邏輯**

找到 `handlePayment()` 函數中 `businessStore.addOrder(order)` 的位置，在其後添加：

```typescript
// 4. 【新增】自動扣減庫存
try {
  await processOrderStockDeduction(order);
} catch (error) {
  console.error('庫存扣減失敗：', error);
  showToast('訂單已完成，但庫存扣減失敗，請檢查庫存日誌');
  // 不中斷結帳流程
}
```

**Step 3: 測試自動扣減（手動測試）**

1. Run: `npm run dev`
2. 打開應用，點選有庫存的品項（例如牛五花）
3. 加入購物車，進行結帳
4. 完成付款後，檢查：
   - 開發者工具 Console 無錯誤
   - IndexedDB → stockChangeLogs 有新記錄
   - 品項庫存已扣減

Expected: 訂單完成後庫存自動扣減，並記錄到變更日誌

**Step 4: Commit**

```bash
git add src/components/modals/CheckoutModal.vue
git commit -m "feat(checkout): 整合自動庫存扣減到結帳流程"
```

---

## 階段 3：禁止缺貨點餐（預估半天）

### Task 9: 修改 MenuItemCard 組件

**Files:**
- Modify: `pos/src/components/menu/MenuItemCard.vue` (或類似路徑)

**注意**: 此任務需要先確認 MenuItemCard 組件的實際路徑。如果不存在，則需要修改渲染菜單項目的組件。

**Step 1: 新增庫存狀態 computed**

在 `<script setup>` 中添加：

```typescript
import { computed } from 'vue';
import { useInventoryStore } from '@/stores';
import { showToast } from 'vant';

const inventoryStore = useInventoryStore();

// 取得庫存資訊
const inventory = computed(() =>
  inventoryStore.getInventoryByItemId(props.item.id)
);

const currentStock = computed(() => inventory.value?.currentStock ?? 0);
const unit = computed(() => inventory.value?.unit ?? '');

// 庫存狀態判斷
const isOutOfStock = computed(() => {
  if (!inventory.value) return false; // 未啟用庫存管理
  return inventory.value.currentStock === 0;
});

const isLowStock = computed(() => {
  if (!inventory.value || !inventory.value.safeStock) return false;
  return (
    inventory.value.currentStock > 0 &&
    inventory.value.currentStock < inventory.value.safeStock
  );
});
```

**Step 2: 修改 handleClick 函數**

在現有的 `handleClick` 函數開頭添加庫存檢查：

```typescript
const handleClick = (): void => {
  if (isOutOfStock.value) {
    showToast('該品項已售完');
    return;
  }

  // 原有的邏輯（觸發規格選擇 Modal）
  emit('click', props.item);
};
```

**Step 3: 在 template 中添加庫存徽章**

在 `<template>` 的菜單卡片中添加：

```vue
<div
  class="menu-item-card"
  :class="{
    'out-of-stock': isOutOfStock,
    'low-stock': isLowStock
  }"
  @click="handleClick"
>
  <!-- 現有內容 -->

  <!-- 庫存狀態徽章（新增） -->
  <div v-if="isOutOfStock" class="stock-badge sold-out">
    已售完
  </div>
  <div v-else-if="isLowStock" class="stock-badge low-stock">
    剩餘 {{ currentStock }} {{ unit }}
  </div>
</div>
```

**Step 4: 新增樣式**

在 `<style scoped>` 中添加：

```css
.out-of-stock {
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(100%);
}

.stock-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
  z-index: 1;
}

.sold-out {
  background: #ff4d4f;
  color: white;
}

.low-stock {
  background: #faad14;
  color: white;
}
```

**Step 5: 測試缺貨行為**

1. 在瀏覽器 Console 手動將品項庫存設為 0：
   ```javascript
   const store = useInventoryStore();
   store.setStock(1, 0); // 將 ID=1 的品項庫存設為 0
   ```
2. 驗證：
   - 菜單上該品項變灰
   - 顯示「已售完」徽章
   - 點擊時顯示 Toast「該品項已售完」
   - 無法加入購物車

Expected: 缺貨品項完全無法點餐

**Step 6: Commit**

```bash
git add src/components/menu/ # 或實際路徑
git commit -m "feat(menu): 實作缺貨品項禁止點餐功能"
```

---

## 階段 4：批次盤點功能（預估 1-2 天）

### Task 10: 創建 StocktakeModal 組件（骨架）

**Files:**
- Create: `pos/src/components/inventory/StocktakeModal.vue`

**Step 1: 創建文件並新增骨架**

創建 `pos/src/components/inventory/StocktakeModal.vue`：

```vue
<template>
  <van-popup
    v-model:show="isOpen"
    position="center"
    :style="{ width: '90%', maxHeight: '90vh' }"
    closeable
  >
    <div class="stocktake-modal">
      <!-- Header -->
      <div class="modal-header">
        <h3>📦 庫存盤點</h3>
        <p class="stocktake-date">盤點日期：{{ stocktakeDate }}</p>
      </div>

      <!-- Body: 待實作 -->
      <div class="modal-body">
        盤點列表（待實作）
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <van-button plain @click="handleCancel">取消</van-button>
        <van-button type="primary" @click="handleSubmit">提交盤點結果</van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  show: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'success'): void;
}>();

const isOpen = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
});

const stocktakeDate = ref(new Date().toISOString().split('T')[0]);

function handleCancel(): void {
  isOpen.value = false;
}

async function handleSubmit(): Promise<void> {
  // 待實作
  console.log('提交盤點');
}
</script>

<style scoped>
.stocktake-modal {
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.modal-header {
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.stocktake-date {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 0;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #eee;
}

.modal-footer button {
  flex: 1;
}
</style>
```

**Step 2: 確認編譯無誤**

Run: `npm run build`
Expected: 編譯成功

**Step 3: Commit**

```bash
git add src/components/inventory/StocktakeModal.vue
git commit -m "feat(inventory): 創建 StocktakeModal 組件骨架"
```

---

### Task 11: 實作 StocktakeModal 品項列表

**Files:**
- Modify: `pos/src/components/inventory/StocktakeModal.vue:20-80`

**Step 1: 新增盤點品項類型和狀態**

在 `<script setup>` 中添加：

```typescript
import { ref, computed, watch } from 'vue';
import { useInventoryStore, useConfigStore } from '@/stores';
import { submitStocktake } from '@/services/InventoryService';
import { showToast } from 'vant';

interface StocktakeItem {
  itemId: number;
  itemName: string;
  icon: string;
  systemStock: number;
  actualStock: number;
  difference: number;
  unit: string;
}

const inventoryStore = useInventoryStore();
const configStore = useConfigStore();

const stocktakeItems = ref<StocktakeItem[]>([]);
const note = ref('');

// 初始化盤點項目
watch(isOpen, (newOpen) => {
  if (newOpen) {
    initStocktakeItems();
  }
});

function initStocktakeItems(): void {
  stocktakeItems.value = inventoryStore.allInventory.map(inv => {
    const menuItem = configStore.getMenuItemById(inv.itemId);
    return {
      itemId: inv.itemId,
      itemName: inv.itemName,
      icon: menuItem?.icon || '📦',
      systemStock: inv.currentStock,
      actualStock: inv.currentStock, // 預設為系統庫存
      difference: 0,
      unit: inv.unit
    };
  });
}

// 計算差異
function calculateDifference(item: StocktakeItem): void {
  item.difference = item.actualStock - item.systemStock;
}

// 總差異
const totalDifference = computed(() => {
  return stocktakeItems.value.reduce((sum, item) => sum + item.difference, 0);
});
```

**Step 2: 實作 template 的 body 部分**

替換 `<div class="modal-body">` 的內容：

```vue
<div class="modal-body">
  <van-cell-group>
    <van-cell
      v-for="item in stocktakeItems"
      :key="item.itemId"
      class="stocktake-item"
    >
      <template #title>
        <div class="item-info">
          <span class="item-icon">{{ item.icon }}</span>
          <span class="item-name">{{ item.itemName }}</span>
        </div>
      </template>

      <template #value>
        <div class="stock-info">
          <!-- 系統庫存 -->
          <div class="system-stock">
            系統：{{ item.systemStock }} {{ item.unit }}
          </div>

          <!-- 實際數量輸入 -->
          <van-stepper
            v-model="item.actualStock"
            min="0"
            max="9999"
            :step="1"
            @change="calculateDifference(item)"
          />

          <!-- 差異顯示 -->
          <div
            class="difference"
            :class="{
              'positive': item.difference > 0,
              'negative': item.difference < 0
            }"
          >
            {{ item.difference > 0 ? '+' : '' }}{{ item.difference }}
          </div>
        </div>
      </template>
    </van-cell>
  </van-cell-group>

  <!-- 統計資訊 -->
  <div class="summary">
    <van-cell title="總差異" :value="totalDifference.toString()" />
  </div>

  <!-- 備註 -->
  <van-field
    v-model="note"
    label="盤點備註"
    type="textarea"
    placeholder="選填，例如：營業前例行盤點"
    maxlength="200"
    show-word-limit
  />
</div>
```

**Step 3: 添加樣式**

在 `<style scoped>` 中添加：

```css
.item-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-icon {
  font-size: 20px;
}

.item-name {
  font-size: 14px;
  font-weight: 500;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-stock {
  min-width: 80px;
  font-size: 14px;
  color: #666;
}

.difference {
  min-width: 40px;
  text-align: center;
  font-weight: bold;
}

.difference.positive {
  color: #52c41a; /* 綠色 */
}

.difference.negative {
  color: #ff4d4f; /* 紅色 */
}

.summary {
  margin-top: 16px;
}
```

**Step 4: 測試盤點列表（手動測試）**

1. 在 InventoryModal 中添加測試按鈕（臨時）
2. 點擊測試按鈕打開 StocktakeModal
3. 驗證：
   - 顯示所有品項
   - 可以調整實際數量
   - 差異自動計算
   - 總差異正確

Expected: 盤點列表正常顯示和計算

**Step 5: Commit**

```bash
git add src/components/inventory/StocktakeModal.vue
git commit -m "feat(inventory): 實作 StocktakeModal 品項列表和差異計算"
```

---

### Task 12: 實作 StocktakeModal 提交邏輯

**Files:**
- Modify: `pos/src/components/inventory/StocktakeModal.vue:90-120`

**Step 1: 實作 handleSubmit 函數**

```typescript
import { showToast, showConfirmDialog } from 'vant';

async function handleSubmit(): Promise<void> {
  // 檢查是否有較大差異（> 20%）
  const largeDifferences = stocktakeItems.value.filter(item => {
    if (item.systemStock === 0) return false;
    const percentDiff = Math.abs(item.difference / item.systemStock);
    return percentDiff > 0.2; // 差異超過 20%
  });

  if (largeDifferences.length > 0) {
    try {
      await showConfirmDialog({
        title: '盤點差異較大',
        message: `以下品項差異超過 20%：\n${largeDifferences.map(item => `${item.itemName}：${item.difference > 0 ? '+' : ''}${item.difference}`).join('\n')}\n\n是否確認提交？`
      });
    } catch {
      return; // 用戶取消
    }
  }

  try {
    await submitStocktake({
      stocktakeDate: stocktakeDate.value,
      items: stocktakeItems.value,
      note: note.value
    });

    showToast('盤點完成');
    emit('success');
    isOpen.value = false;
  } catch (error) {
    console.error('盤點失敗：', error);
    showToast('盤點失敗，請重試');
  }
}
```

**Step 2: 測試完整盤點流程（手動測試）**

1. 打開 StocktakeModal
2. 修改部分品項的實際數量（例如：系統 100 → 實際 95）
3. 點擊「提交盤點結果」
4. 驗證：
   - 如果差異 > 20%，彈出確認對話框
   - 提交後顯示「盤點完成」
   - 庫存已更新
   - IndexedDB → stocktakeRecords 有新記錄
   - IndexedDB → stockChangeLogs 有變更記錄

Expected: 盤點流程完整運作

**Step 3: Commit**

```bash
git add src/components/inventory/StocktakeModal.vue
git commit -m "feat(inventory): 實作 StocktakeModal 提交邏輯和差異警告"
```

---

### Task 13: 整合 StocktakeModal 到 InventoryModal

**Files:**
- Modify: `pos/src/components/modals/InventoryModal.vue:40-80`

**Step 1: 匯入 StocktakeModal**

在 `InventoryModal.vue` 的 `<script setup>` 中添加：

```typescript
import StocktakeModal from '@/components/inventory/StocktakeModal.vue';

const showStocktakeModal = ref(false);

function openStocktakeModal(): void {
  showStocktakeModal.value = true;
}

function handleStocktakeSuccess(): void {
  // 重新載入庫存總覽
  // (InventoryOverview 會自動反應 Store 變化，通常不需要額外處理)
  showToast('盤點完成，庫存已更新');
}
```

**Step 2: 新增「盤點」標籤頁**

在 `<van-tabs>` 中添加新標籤頁：

```vue
<van-tabs v-model:active="activeTab">
  <van-tab title="庫存總覽">
    <InventoryOverview />
  </van-tab>

  <van-tab title="進貨管理">
    <RestockForm @success="handleRestockSuccess" />
  </van-tab>

  <van-tab title="進貨歷史">
    <RestockHistory />
  </van-tab>

  <!-- 新增 -->
  <van-tab title="盤點">
    <div class="stocktake-tab">
      <van-button type="primary" size="large" @click="openStocktakeModal">
        🔍 開始盤點
      </van-button>
      <p class="tip">盤點所有品項的實際庫存數量</p>
    </div>
  </van-tab>
</van-tabs>

<!-- StocktakeModal -->
<StocktakeModal
  v-model:show="showStocktakeModal"
  @success="handleStocktakeSuccess"
/>
```

**Step 3: 添加樣式**

在 `<style scoped>` 中添加：

```css
.stocktake-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px 20px;
}

.tip {
  font-size: 14px;
  color: #666;
}
```

**Step 4: 測試整合（手動測試）**

1. 打開應用，點擊「📦 庫存」
2. 切換到「盤點」標籤頁
3. 點擊「🔍 開始盤點」
4. 驗證 StocktakeModal 正常打開

Expected: 盤點功能完整整合到庫存管理

**Step 5: Commit**

```bash
git add src/components/modals/InventoryModal.vue
git commit -m "feat(inventory): 整合盤點功能到 InventoryModal"
```

---

## 階段 5：動態菜單管理（預估 2-3 天）

**注意**: 此階段涉及較大的架構變更（ConfigStore 從硬編碼改為 IndexedDB 載入）。建議分多個小步驟謹慎實作。

### Task 14: 確認 MenuItem 類型定義

**Files:**
- Modify: `pos/src/types/menu.ts:10-40`

**Step 1: 確認或新增 active 欄位**

檢查 `MenuItem` 介面，確保有 `active` 欄位：

```typescript
export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  icon: string;
  description?: string;
  active: boolean;         // 確認此欄位存在
  sortOrder?: number;      // 確認此欄位存在
  createdAt: string;       // 確認此欄位存在
  updatedAt: string;       // 確認此欄位存在
}
```

**Step 2: 如果欄位不存在，則添加**

**Step 3: 確認編譯無誤**

Run: `npm run build`

**Step 4: Commit（如果有變更）**

```bash
git add src/types/menu.ts
git commit -m "feat(types): 確認 MenuItem 類型定義完整"
```

---

### Task 15: 新增 MenuService CRUD 函數（database.ts）

**Files:**
- Modify: `pos/src/services/database.ts:end`

**Step 1: 新增 addMenuItem 函數**

在 `database.ts` 末尾添加：

```typescript
/**
 * 新增菜單品項
 */
export async function addMenuItem(item: MenuItem): Promise<void> {
  try {
    await db.items.add(item);
  } catch (error) {
    console.error('新增菜單品項失敗：', error);
    throw error;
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
    });
  } catch (error) {
    console.error('更新菜單品項失敗：', error);
    throw error;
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
    });
  } catch (error) {
    console.error('刪除菜單品項失敗：', error);
    throw error;
  }
}

/**
 * 查詢所有菜單品項
 */
export async function getAllMenuItems(): Promise<MenuItem[]> {
  try {
    const items = await db.items.toArray();
    return items;
  } catch (error) {
    console.error('查詢菜單品項失敗：', error);
    throw error;
  }
}
```

**Step 2: 確認編譯無誤**

Run: `npm run build`

**Step 3: Commit**

```bash
git add src/services/database.ts
git commit -m "feat(database): 新增菜單品項 CRUD 函數"
```

---

### Task 16: 創建 MenuService（整合菜單和庫存）

**Files:**
- Create: `pos/src/services/MenuService.ts`

**注意**: 這一步較複雜，需要同時處理菜單新增和庫存同步。

**Step 1: 創建 MenuService 骨架**

創建 `pos/src/services/MenuService.ts`：

```typescript
/**
 * 菜單管理業務邏輯服務
 */

import { addMenuItem as dbAddMenuItem, updateMenuItem as dbUpdateMenuItem } from './database';
import { saveInventory } from './database';
import { logStockChange } from './InventoryService';
import { generateId } from '@/utils/formatters';
import { useConfigStore } from '@/stores';
import type { MenuItem, Inventory, InventoryUnit } from '@/types';

/**
 * 生成新的菜單品項 ID
 */
function generateNewItemId(): number {
  const configStore = useConfigStore();
  const existingIds = configStore.menuItems.map(item => item.id);
  const maxId = Math.max(...existingIds, 0);
  return maxId + 1;
}

/**
 * 新增菜單品項（含庫存同步）
 */
export async function addMenuItem(data: {
  name: string;
  category: string;
  price: number;
  icon: string;
  description?: string;
  initialStock: number;
  unit: InventoryUnit;
  safeStock?: number;
}): Promise<void> {
  // 待實作
}

/**
 * 更新菜單品項
 */
export async function updateMenuItem(
  id: number,
  data: {
    name?: string;
    price?: number;
    icon?: string;
    description?: string;
  }
): Promise<void> {
  // 待實作
}
```

**Step 2: 實作 addMenuItem**

```typescript
export async function addMenuItem(data: {
  name: string;
  category: string;
  price: number;
  icon: string;
  description?: string;
  initialStock: number;
  unit: InventoryUnit;
  safeStock?: number;
}): Promise<void> {
  // 1. 生成新 ID
  const newId = generateNewItemId();

  // 2. 創建 MenuItem
  const menuItem: MenuItem = {
    id: newId,
    name: data.name,
    category: data.category,
    price: data.price,
    icon: data.icon,
    description: data.description,
    active: true,
    sortOrder: newId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // 3. 儲存到 IndexedDB items 表
  await dbAddMenuItem(menuItem);

  // 4. 同步建立庫存記錄
  const inventory: Inventory = {
    itemId: newId,
    itemName: data.name,
    currentStock: data.initialStock,
    unit: data.unit,
    safeStock: data.safeStock,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  await saveInventory(inventory);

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
    });
  }
}
```

**Step 3: 實作 updateMenuItem**

```typescript
export async function updateMenuItem(
  id: number,
  data: {
    name?: string;
    price?: number;
    icon?: string;
    description?: string;
  }
): Promise<void> {
  await dbUpdateMenuItem(id, data);
}
```

**Step 4: 確認編譯無誤**

Run: `npm run build`

**Step 5: Commit**

```bash
git add src/services/MenuService.ts
git commit -m "feat(service): 創建 MenuService，實作新增/更新品項"
```

---

### Task 17: 修改 ConfigStore（從 IndexedDB 載入菜單）

**此任務較複雜，需謹慎處理。建議先備份 ConfigStore 的原始代碼。**

**Files:**
- Modify: `pos/src/stores/config.ts:10-50`

**Step 1: 新增 loadMenuItems 方法**

找到 ConfigStore 的 `defineStore` 定義，在 return 之前添加：

```typescript
import { getAllMenuItems } from '@/services/database';

// 在 defineStore 內部：
const menuItems = ref<MenuItem[]>([]);

/**
 * 從 IndexedDB 載入菜單品項
 */
async function loadMenuItems(): Promise<void> {
  try {
    const items = await getAllMenuItems();
    menuItems.value = items.filter(item => item.active); // 只顯示啟用的
  } catch (error) {
    console.error('載入菜單品項失敗：', error);
    // 如果載入失敗，保留硬編碼的預設值
  }
}

/**
 * 切換品項啟用狀態
 */
async function toggleMenuItem(id: number): Promise<void> {
  const item = menuItems.value.find(i => i.id === id);
  if (!item) return;

  const newActive = !item.active;
  await updateMenuItem(id, { active: newActive });
  await loadMenuItems(); // 重新載入
}
```

**Step 2: 在 return 中加入新方法**

```typescript
return {
  menuItems,
  // ... 其他屬性
  loadMenuItems,
  toggleMenuItem,
  // ...
};
```

**Step 3: 在應用啟動時調用 loadMenuItems**

修改 `pos/src/main.ts` 或 `pos/src/App.vue`：

```typescript
// 在 App.vue 的 onMounted 或 main.ts 中
import { useConfigStore } from '@/stores';

const configStore = useConfigStore();
await configStore.loadMenuItems();
```

**Step 4: 測試菜單載入**

1. Run: `npm run dev`
2. 打開開發者工具 → Console
3. 檢查是否有 `loadMenuItems` 相關錯誤
4. 驗證菜單正常顯示

Expected: 菜單從 IndexedDB 載入（如果是第一次，可能為空，需要初始化資料）

**Step 5: Commit**

```bash
git add src/stores/config.ts src/main.ts # 或 App.vue
git commit -m "feat(store): ConfigStore 改為從 IndexedDB 載入菜單"
```

---

## 後續任務（篇幅限制，簡要說明）

### Task 18-20: 創建菜單管理 UI

- 創建 MenuManagementModal.vue
- 創建 AddMenuItemForm.vue
- 創建 MenuItemList.vue（品項列表）
- 整合到 SettingsModal.vue

### Task 21-22: 測試與文件

- 執行完整手動測試清單
- 創建 INVENTORY-PHASE2-TESTING-CHECKLIST.md
- 更新 spec.md、task.md、CLAUDE.md

---

## 測試策略

### 手動測試清單

#### 自動扣減測試
- [ ] 完成一筆訂單，檢查庫存是否扣減
- [ ] 檢查 stockChangeLogs 是否有記錄
- [ ] 連續完成 5 筆訂單，驗證庫存正確

#### 缺貨禁止點餐測試
- [ ] 將品項庫存設為 0
- [ ] 驗證菜單上顯示「已售完」
- [ ] 驗證點擊時出現 Toast
- [ ] 驗證品項變灰且 grayscale

#### 盤點功能測試
- [ ] 盤點所有品項（部分增加、部分減少）
- [ ] 驗證差異計算正確
- [ ] 提交後檢查庫存是否更新
- [ ] 檢查 stocktakeRecords 是否儲存
- [ ] 檢查變更日誌是否正確

#### 新增品項測試
- [ ] 新增一個新品項
- [ ] 設定初始庫存
- [ ] 驗證品項出現在菜單
- [ ] 驗證可以正常點餐
- [ ] 驗證庫存扣減正常

---

## 錯誤處理指南

1. **庫存扣減失敗**: 顯示 Toast 但允許訂單完成
2. **盤點提交失敗**: 保留用戶輸入，顯示錯誤訊息
3. **IndexedDB QuotaExceededError**: 提示清理舊資料
4. **品項 ID 衝突**: 使用 max(ids)+1 並檢查唯一性

---

## 提交規範

每個 Task 完成後必須提交：

```bash
# 格式：
git commit -m "feat(scope): 簡短描述"
git commit -m "fix(scope): 修復問題描述"
git commit -m "refactor(scope): 重構描述"

# 例如：
git commit -m "feat(inventory): 新增庫存變更日誌類型定義"
git commit -m "feat(database): 升級 IndexedDB 到版本 3"
git commit -m "feat(service): 實作自動庫存扣減功能"
```

---

**實作計劃結束**

**預估總時間**: 7-12 天（依開發速度調整）

**完成標準**:
- ✅ 所有訂單自動扣減庫存
- ✅ 缺貨品項完全無法點餐
- ✅ 盤點功能可正常使用
- ✅ 可以新增品項並同步庫存
- ✅ 所有變更都有日誌記錄
