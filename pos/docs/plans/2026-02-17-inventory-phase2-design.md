# 庫存管理系統 Phase 2 設計文件

> **版本**：v1.0
> **建立日期**：2026-02-17
> **設計者**：Claude Code Assistant
> **狀態**：設計完成，待實作

---

## 📋 目錄

1. [專案概述](#專案概述)
2. [需求總結](#需求總結)
3. [架構設計](#架構設計)
4. [資料結構設計](#資料結構設計)
5. [核心功能邏輯](#核心功能邏輯)
6. [UI/UX 設計](#uiux-設計)
7. [錯誤處理](#錯誤處理)
8. [測試策略](#測試策略)
9. [實作順序](#實作順序)

---

## 專案概述

### 背景

Phase 1 已完成基礎庫存管理功能：
- ✅ 庫存進貨管理
- ✅ 初始庫存設定
- ✅ 庫存總覽
- ✅ 進貨歷史查詢
- ✅ 低庫存預警

### Phase 2 目標

實現完整的庫存自動化與管理擴展：
1. **自動庫存扣減**：銷售後自動扣減庫存，並記錄變更日誌
2. **庫存預警強化**：缺貨品項禁止點餐，菜單顯示庫存狀態
3. **批次盤點功能**：支援一次性盤點所有品項，生成差異報表
4. **動態菜單管理**：支援新增/編輯/刪除菜單品項，自動同步庫存

### 核心設計原則

- **服務層架構**：分離狀態管理和業務邏輯
- **標準版變更日誌**：記錄關聯資訊（訂單號、進貨ID、盤點ID）
- **完全禁止缺貨點餐**：庫存為 0 時品項變灰且無法點擊
- **批次盤點模式**：一次盤點所有品項，提高效率

---

## 需求總結

### 功能需求

#### 1. 自動庫存扣減
- 用戶結帳完成後，系統自動扣減相關品項庫存
- 根據訂單明細逐項扣減（數量 = 訂單品項數量）
- 記錄每次扣減到變更日誌，關聯訂單編號

#### 2. 庫存變更日誌（標準版）
- 記錄所有庫存變動（進貨、銷售、盤點、手動調整、損耗）
- 包含關聯資訊：
  - 進貨：關聯進貨記錄 ID
  - 銷售：關聯訂單編號
  - 盤點：關聯盤點記錄 ID
  - 手動調整/損耗：記錄原因
- 支援查詢與篩選（按品項、日期範圍、變更類型）

#### 3. 庫存預警強化
- **缺貨標記**：庫存 = 0 時顯示「已售完」徽章
- **禁止點餐**：缺貨品項變灰、無法點擊、顯示 Toast 提示
- **低庫存提示**：庫存 > 0 但 < 安全庫存時顯示「剩餘 X 串」

#### 4. 批次盤點功能
- 一次顯示所有 14 個品項（系統庫存 + 實際數量輸入框）
- 自動計算差異（實際 - 系統）
- 差異視覺標記（紅色=短少，綠色=多餘）
- 提交後批次更新庫存並記錄盤點記錄
- 可選：差異較大時彈出二次確認（> 20%）

#### 5. 動態菜單管理
- 新增品項：輸入名稱、分類、價格、圖示、描述、初始庫存
- 編輯品項：修改名稱、價格、圖示、描述（不影響庫存）
- 刪除品項：軟刪除（設為 inactive），保留歷史記錄
- 啟用/停用品項：臨時下架功能

### 非功能需求

- **效能**：庫存檢查不應延遲菜單渲染（< 50ms）
- **可靠性**：庫存扣減失敗不應影響訂單完成
- **可追溯性**：所有庫存變更必須有完整日誌
- **易用性**：盤點操作應直觀，新增品項表單應簡潔

---

## 架構設計

### 三層架構

```
┌─────────────────────────────────────────────────┐
│              UI 層（Vue 組件）                    │
├─────────────────────────────────────────────────┤
│  • MainView.vue（菜單項目檢查庫存）              │
│  • MenuItemCard.vue（缺貨標記 + 禁用）           │
│  • CheckoutModal.vue（結帳後觸發扣減）           │
│  • InventoryModal.vue（新增「盤點」標籤頁）      │
│  • StocktakeModal.vue（批次盤點介面）           │
│  • StockChangeLogModal.vue（變更日誌查詢）      │
│  • SettingsModal.vue（新增「菜單管理」標籤頁）  │
│  • MenuManagementModal.vue（品項 CRUD）         │
└─────────────────────────────────────────────────┘
                        ↓↑
┌─────────────────────────────────────────────────┐
│           服務層（Business Logic）                │
├─────────────────────────────────────────────────┤
│  InventoryService.ts（新增）                     │
│  • processOrderStockDeduction(order)            │
│  • logStockChange(log)                          │
│  • submitStocktake(items)                       │
│  • checkStockAvailability(itemId, qty)          │
│  • getStockChangeLogs(options)                  │
│                                                  │
│  MenuService.ts（新增或整合到 database.ts）      │
│  • addMenuItem(item)                            │
│  • updateMenuItem(id, data)                     │
│  • deleteMenuItem(id)（軟刪除）                 │
│  • syncMenuToInventory(itemId)                  │
└─────────────────────────────────────────────────┘
                        ↓↑
┌─────────────────────────────────────────────────┐
│          狀態管理層（Pinia Stores）               │
├─────────────────────────────────────────────────┤
│  • ConfigStore（改為從 IndexedDB 載入）         │
│  • InventoryStore（已有，新增 getter）           │
│  • BusinessStore（已有）                        │
└─────────────────────────────────────────────────┘
                        ↓↑
┌─────────────────────────────────────────────────┐
│         數據持久層（IndexedDB）                   │
├─────────────────────────────────────────────────┤
│  • items 表（已有，確保 CRUD 完整）              │
│  • inventory 表（已有）                          │
│  • stockChangeLogs 表（新增）                   │
│  • stocktakeRecords 表（新增）                  │
└─────────────────────────────────────────────────┘
```

### 資料流圖

#### 自動扣減流程
```
用戶結帳 → CheckoutModal.handlePayment()
  ↓
businessStore.addOrder(order)
  ↓
InventoryService.processOrderStockDeduction(order)
  ↓
對每個訂單品項：
  ├─ inventoryStore.decreaseStock(itemId, qty)
  └─ InventoryService.logStockChange({
       changeType: 'sale',
       relatedId: orderNumber,
       ...
     })
  ↓
IndexedDB 更新（inventory + stockChangeLogs）
```

#### 盤點流程
```
用戶點擊「開始盤點」 → StocktakeModal 顯示
  ↓
顯示所有品項（系統庫存 + 輸入框）
  ↓
用戶輸入實際數量
  ↓
系統自動計算差異（實際 - 系統）
  ↓
用戶點擊「提交盤點」
  ↓
InventoryService.submitStocktake(items)
  ↓
對每個有差異的品項：
  ├─ inventoryStore.setStock(itemId, actualStock)
  └─ InventoryService.logStockChange({
       changeType: 'stocktake',
       relatedId: stocktakeId,
       ...
     })
  ↓
儲存盤點記錄到 stocktakeRecords
```

#### 禁止點餐流程
```
渲染菜單 → MenuItemCard
  ↓
computed: isOutOfStock = (currentStock === 0)
  ↓
如果 isOutOfStock === true：
  ├─ 添加 .out-of-stock 類（變灰 + grayscale）
  ├─ 顯示「已售完」徽章
  └─ 點擊時顯示 Toast，不執行 addItem()
```

#### 新增品項流程
```
用戶填寫表單 → AddMenuItemForm
  ↓
生成新 itemId（max(ids) + 1）
  ↓
MenuService.addMenuItem(menuItem)
  ↓
database.addMenuItem() → IndexedDB items 表
  ↓
MenuService.syncMenuToInventory(itemId)
  ↓
database.saveInventory() → IndexedDB inventory 表
  ↓
InventoryService.logStockChange({
  changeType: 'adjustment',
  reason: '新品項初始庫存設定'
})
  ↓
configStore.loadMenuItems() → 重新載入菜單
```

---

## 資料結構設計

### 新增的 IndexedDB 表

#### 1. stockChangeLogs 表

```typescript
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

// IndexedDB schema
stockChangeLogs: {
  keyPath: 'id',
  indexes: [
    'itemId',
    'changeType',
    'createdAt',
    'businessDate',
    'relatedId'
  ]
}
```

#### 2. stocktakeRecords 表

```typescript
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

// IndexedDB schema
stocktakeRecords: {
  keyPath: 'id',
  indexes: [
    'stocktakeDate',
    'createdAt'
  ]
}
```

### 更新 IndexedDB 版本

```typescript
// database.ts 中更新版本號
class HangrouPOSDatabase extends Dexie {
  inventory!: Table<Inventory, number>;
  restockHistory!: Table<RestockRecord, string>;
  stockChangeLogs!: Table<StockChangeLog, string>; // 新增
  stocktakeRecords!: Table<StocktakeRecord, string>; // 新增

  constructor() {
    super('HangrouPOSDB');

    // 升級到版本 3
    this.version(3).stores({
      inventory: 'itemId, currentStock, lastRestockDate, *unit',
      restockHistory: 'id, itemId, restockDate, supplierName, createdAt',
      stockChangeLogs: 'id, itemId, changeType, createdAt, businessDate, relatedId', // 新增
      stocktakeRecords: 'id, stocktakeDate, createdAt' // 新增
    });
  }
}
```

### MenuItem 更新（支援動態管理）

```typescript
export interface MenuItem {
  /** 品項 ID */
  id: number;

  /** 品項名稱 */
  name: string;

  /** 分類 */
  category: string;

  /** 價格 */
  price: number;

  /** 圖示 */
  icon: string;

  /** 描述 */
  description?: string;

  /** 是否啟用（false = 軟刪除/停用） */
  active: boolean;

  /** 排序順序 */
  sortOrder?: number;

  /** 建立時間 */
  createdAt: string;

  /** 更新時間 */
  updatedAt: string;
}
```

---

## 核心功能邏輯

### 功能 1：自動庫存扣減

#### InventoryService.ts

```typescript
/**
 * 處理訂單庫存扣減
 * @param order 訂單物件
 */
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

    // 4. 記錄變更後庫存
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

/**
 * 記錄庫存變更日誌
 * @param log 變更日誌物件
 */
export async function logStockChange(log: Omit<StockChangeLog, 'id' | 'createdAt'>): Promise<void> {
  const logRecord: StockChangeLog = {
    id: generateId('log'),
    ...log,
    createdAt: new Date().toISOString()
  };

  await addStockChangeLog(logRecord);
}
```

#### CheckoutModal.vue 整合

```typescript
// CheckoutModal.vue
import { processOrderStockDeduction } from '@/services/InventoryService';

async function handlePayment(): Promise<void> {
  try {
    // 1. 驗證付款金額
    if (paidAmount.value < total.value) {
      showToast('實收金額不足');
      return;
    }

    // 2. 創建訂單
    const order: Order = {
      orderNumber: generateNextOrderNumber(),
      items: cartStore.items,
      // ... 其他欄位
    };

    // 3. 儲存訂單
    await businessStore.addOrder(order);

    // 4. 【新增】自動扣減庫存
    try {
      await processOrderStockDeduction(order);
    } catch (error) {
      console.error('庫存扣減失敗：', error);
      // 選擇 A：顯示警告但允許訂單完成（推薦）
      showToast('訂單已完成，但庫存扣減失敗，請檢查庫存日誌');
      // 不中斷結帳流程
    }

    // 5. 列印小票
    // 6. 清空購物車
    // 7. 關閉 Modal
    showToast('結帳成功');
    uiStore.closeCheckoutModal();
  } catch (error) {
    console.error('結帳失敗：', error);
    showToast('結帳失敗，請重試');
  }
}
```

---

### 功能 2：禁止缺貨品項點餐

#### MenuItemCard.vue

```vue
<template>
  <div
    class="menu-item-card"
    :class="{
      'out-of-stock': isOutOfStock,
      'low-stock': isLowStock
    }"
    @click="handleClick"
  >
    <!-- 品項內容 -->
    <div class="item-icon">{{ item.icon }}</div>
    <div class="item-name">{{ item.name }}</div>
    <div class="item-price">NT$ {{ item.price }}</div>

    <!-- 庫存狀態徽章 -->
    <div v-if="isOutOfStock" class="stock-badge sold-out">
      已售完
    </div>
    <div v-else-if="isLowStock" class="stock-badge low-stock">
      剩餘 {{ currentStock }} {{ unit }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useInventoryStore } from '@/stores';
import { showToast } from 'vant';

interface Props {
  item: MenuItem;
}

const props = defineProps<Props>();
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

// 點擊處理
const handleClick = (): void => {
  if (isOutOfStock.value) {
    showToast('該品項已售完');
    return;
  }

  // 正常加入購物車邏輯（觸發規格選擇 Modal）
  emit('click', props.item);
};
</script>

<style scoped>
.menu-item-card {
  position: relative;
  /* ... 其他樣式 */
}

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
}

.sold-out {
  background: #ff4d4f;
  color: white;
}

.low-stock {
  background: #faad14;
  color: white;
}
</style>
```

---

### 功能 3：批次盤點功能

#### StocktakeModal.vue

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

      <!-- Body -->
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
          <van-cell title="總差異" :value="totalDifference" />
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

      <!-- Footer -->
      <div class="modal-footer">
        <van-button plain @click="handleCancel">取消</van-button>
        <van-button type="primary" @click="handleSubmit">提交盤點結果</van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useInventoryStore, useConfigStore } from '@/stores';
import { submitStocktake } from '@/services/InventoryService';
import { showToast, showConfirmDialog } from 'vant';
import { formatDate } from '@/utils/formatters';

interface StocktakeItem {
  itemId: number;
  itemName: string;
  icon: string;
  systemStock: number;
  actualStock: number;
  difference: number;
  unit: string;
}

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'success'): void;
}>();

const inventoryStore = useInventoryStore();
const configStore = useConfigStore();

const isOpen = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
});

const stocktakeDate = ref(formatDate(new Date(), 'YYYY-MM-DD'));
const note = ref('');
const stocktakeItems = ref<StocktakeItem[]>([]);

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

// 提交盤點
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

function handleCancel(): void {
  isOpen.value = false;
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

#### InventoryService.submitStocktake()

```typescript
/**
 * 提交盤點結果
 * @param data 盤點資料
 */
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

---

### 功能 4：動態菜單管理

#### MenuManagementModal.vue

```vue
<template>
  <van-popup
    v-model:show="isOpen"
    position="center"
    :style="{ width: '95%', maxHeight: '90vh' }"
    closeable
  >
    <div class="menu-management-modal">
      <!-- Header -->
      <div class="modal-header">
        <h3>📋 菜單管理</h3>
        <van-button size="small" type="primary" @click="openAddForm">
          + 新增品項
        </van-button>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <van-tabs v-model:active="activeCategory">
          <van-tab title="全部">
            <MenuItemList :items="allMenuItems" @edit="handleEdit" @toggle="handleToggle" />
          </van-tab>
          <van-tab title="雞肉">
            <MenuItemList :items="chickenItems" @edit="handleEdit" @toggle="handleToggle" />
          </van-tab>
          <!-- 其他分類標籤頁 -->
        </van-tabs>
      </div>
    </div>

    <!-- 新增/編輯表單 -->
    <AddMenuItemForm
      v-model:show="showAddForm"
      :editing-item="editingItem"
      @success="handleFormSuccess"
    />
  </van-popup>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useConfigStore } from '@/stores';

const configStore = useConfigStore();
const isOpen = ref(false);
const activeCategory = ref(0);
const showAddForm = ref(false);
const editingItem = ref<MenuItem | null>(null);

const allMenuItems = computed(() =>
  configStore.menuItems.filter(item => item.active)
);

const chickenItems = computed(() =>
  configStore.menuItems.filter(item => item.category === 'chicken' && item.active)
);

function openAddForm(): void {
  editingItem.value = null;
  showAddForm.value = true;
}

function handleEdit(item: MenuItem): void {
  editingItem.value = item;
  showAddForm.value = true;
}

async function handleToggle(item: MenuItem): Promise<void> {
  // 切換啟用/停用狀態
  await configStore.toggleMenuItem(item.id);
}

function handleFormSuccess(): void {
  // 重新載入菜單
  configStore.loadMenuItems();
}
</script>
```

#### AddMenuItemForm.vue

```vue
<template>
  <van-popup
    v-model:show="isOpen"
    position="center"
    :style="{ width: '90%' }"
    closeable
  >
    <div class="add-menu-item-form">
      <div class="form-header">
        <h3>{{ isEditing ? '編輯品項' : '新增品項' }}</h3>
      </div>

      <van-form @submit="handleSubmit">
        <van-field
          v-model="formData.name"
          label="品項名稱"
          placeholder="例如：烤雞心"
          required
          :rules="[{ required: true, message: '請輸入品項名稱' }]"
        />

        <van-field label="分類" required>
          <template #input>
            <van-radio-group v-model="formData.category" direction="horizontal">
              <van-radio name="chicken">🐔 雞肉</van-radio>
              <van-radio name="beef">🐂 牛肉</van-radio>
              <van-radio name="pork">🐖 豬肉</van-radio>
              <van-radio name="vegetable">🥬 蔬菜</van-radio>
              <van-radio name="skewer">🍢 串燒</van-radio>
              <van-radio name="drink">🍺 飲料</van-radio>
            </van-radio-group>
          </template>
        </van-field>

        <van-field
          v-model.number="formData.price"
          label="價格"
          placeholder="NT$"
          type="digit"
          required
          :rules="[{ required: true, message: '請輸入價格' }]"
        />

        <van-field label="圖示" required>
          <template #input>
            <van-radio-group v-model="formData.icon" direction="horizontal">
              <van-radio name="🐔">🐔</van-radio>
              <van-radio name="🐂">🐂</van-radio>
              <van-radio name="🐖">🐖</van-radio>
              <van-radio name="🥬">🥬</van-radio>
              <van-radio name="🍢">🍢</van-radio>
              <van-radio name="🍺">🍺</van-radio>
            </van-radio-group>
          </template>
        </van-field>

        <van-field
          v-model="formData.description"
          label="描述"
          placeholder="選填"
          type="textarea"
          maxlength="100"
        />

        <!-- 只有新增時才顯示初始庫存設定 -->
        <template v-if="!isEditing">
          <van-cell-group title="初始庫存設定">
            <van-field
              v-model.number="formData.initialStock"
              label="初始數量"
              type="digit"
              required
            />

            <van-field label="單位" required>
              <template #input>
                <van-dropdown-menu>
                  <van-dropdown-item v-model="formData.unit" :options="unitOptions" />
                </van-dropdown-menu>
              </template>
            </van-field>

            <van-field
              v-model.number="formData.safeStock"
              label="安全庫存"
              type="digit"
              placeholder="選填"
            />
          </van-cell-group>
        </template>

        <div class="form-footer">
          <van-button plain @click="handleCancel">取消</van-button>
          <van-button type="primary" native-type="submit">
            {{ isEditing ? '確認修改' : '確認新增' }}
          </van-button>
        </div>
      </van-form>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { addMenuItem, updateMenuItem } from '@/services/MenuService';
import { showToast } from 'vant';

interface Props {
  show: boolean;
  editingItem?: MenuItem | null;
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

const isEditing = computed(() => !!props.editingItem);

const formData = ref({
  name: '',
  category: 'chicken',
  price: 0,
  icon: '🐔',
  description: '',
  initialStock: 0,
  unit: '串',
  safeStock: undefined as number | undefined
});

const unitOptions = [
  { text: '串', value: '串' },
  { text: '瓶', value: '瓶' },
  { text: '公斤', value: '公斤' },
  { text: '份', value: '份' },
  { text: '個', value: '個' },
  { text: '盒', value: '盒' }
];

// 監聽編輯品項變化
watch(() => props.editingItem, (item) => {
  if (item) {
    formData.value = {
      name: item.name,
      category: item.category,
      price: item.price,
      icon: item.icon,
      description: item.description || '',
      initialStock: 0,
      unit: '串',
      safeStock: undefined
    };
  } else {
    resetForm();
  }
}, { immediate: true });

function resetForm(): void {
  formData.value = {
    name: '',
    category: 'chicken',
    price: 0,
    icon: '🐔',
    description: '',
    initialStock: 0,
    unit: '串',
    safeStock: undefined
  };
}

async function handleSubmit(): Promise<void> {
  try {
    if (isEditing.value) {
      // 編輯模式
      await updateMenuItem(props.editingItem!.id, {
        name: formData.value.name,
        price: formData.value.price,
        icon: formData.value.icon,
        description: formData.value.description
      });
      showToast('品項更新成功');
    } else {
      // 新增模式
      await addMenuItem(formData.value);
      showToast('品項新增成功');
    }

    emit('success');
    isOpen.value = false;
  } catch (error) {
    console.error('操作失敗：', error);
    showToast('操作失敗，請重試');
  }
}

function handleCancel(): void {
  isOpen.value = false;
}
</script>
```

---

## UI/UX 設計

### 整體 UI 調整

#### 1. InventoryModal.vue 新增「盤點」標籤頁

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

<StocktakeModal v-model:show="showStocktakeModal" @success="handleStocktakeSuccess" />
```

#### 2. SettingsModal.vue 新增「菜單管理」標籤頁

```vue
<van-tabs v-model:active="activeTab">
  <van-tab title="列印設定">
    <!-- 已有內容 -->
  </van-tab>

  <!-- 新增 -->
  <van-tab title="菜單管理">
    <div class="menu-management-tab">
      <van-button type="primary" size="large" @click="openMenuManagement">
        📋 管理菜單品項
      </van-button>
      <p class="tip">新增、編輯或停用菜單品項</p>
    </div>
  </van-tab>
</van-tabs>

<MenuManagementModal v-model:show="showMenuManagement" />
```

### 視覺設計規範

#### 庫存狀態顏色

```css
/* 缺貨 */
.sold-out {
  background: #ff4d4f; /* 紅色 */
  color: white;
}

/* 低庫存 */
.low-stock {
  background: #faad14; /* 橙色 */
  color: white;
}

/* 正常庫存 */
.normal-stock {
  background: #52c41a; /* 綠色 */
  color: white;
}

/* 盤點差異 - 短少 */
.difference.negative {
  color: #ff4d4f;
  font-weight: bold;
}

/* 盤點差異 - 多餘 */
.difference.positive {
  color: #52c41a;
  font-weight: bold;
}
```

---

## 錯誤處理

### 1. 自動扣減失敗

**策略**：選擇 A - 顯示警告但允許訂單完成

**原因**：
- 訂單已完成，不應因庫存問題回滾
- 庫存可以手動盤點調整
- 避免複雜的事務回滾邏輯

**實作**：
```typescript
try {
  await processOrderStockDeduction(order);
} catch (error) {
  console.error('庫存扣減失敗：', error);
  showToast('訂單已完成，但庫存扣減失敗，請檢查庫存日誌');
  // 記錄錯誤到日誌（可選）
  logError('StockDeductionError', error);
}
```

### 2. 盤點提交失敗

**策略**：顯示錯誤訊息，保留用戶輸入

**實作**：
```typescript
async function handleSubmit() {
  try {
    await submitStocktake(data);
    showToast('盤點完成');
    isOpen.value = false;
  } catch (error) {
    console.error('盤點失敗：', error);
    showToast('盤點失敗，請重試');
    // 保留 stocktakeItems 的值，讓用戶可以重新提交
  }
}
```

### 3. IndexedDB 離線存取

**策略**：所有資料操作都應 try-catch

**實作**：
```typescript
try {
  await db.stockChangeLogs.add(log);
} catch (error) {
  if (error.name === 'QuotaExceededError') {
    showToast('儲存空間不足，請清理舊資料');
  } else {
    showToast('資料儲存失敗');
  }
  throw error;
}
```

### 4. 新增品項時 ID 衝突

**策略**：使用 `max(ids) + 1` 生成新 ID，並檢查唯一性

**實作**：
```typescript
function generateNewItemId(): number {
  const existingIds = configStore.menuItems.map(item => item.id);
  const maxId = Math.max(...existingIds, 0);
  return maxId + 1;
}

// 在 addMenuItem 前檢查
if (configStore.menuItems.some(item => item.id === newId)) {
  throw new Error('品項 ID 衝突');
}
```

---

## 測試策略

### 單元測試

#### InventoryService.ts
- `processOrderStockDeduction()` - 模擬訂單，驗證庫存扣減和日誌記錄
- `logStockChange()` - 驗證日誌格式正確
- `submitStocktake()` - 驗證盤點邏輯和批次更新

#### MenuService.ts
- `addMenuItem()` - 驗證品項新增和庫存同步
- `updateMenuItem()` - 驗證品項更新
- `deleteMenuItem()` - 驗證軟刪除邏輯

### 整合測試

#### 自動扣減流程
1. 創建測試訂單
2. 執行結帳
3. 驗證庫存已扣減
4. 檢查變更日誌是否正確記錄

#### 盤點流程
1. 開啟盤點 Modal
2. 修改部分品項數量
3. 提交盤點
4. 驗證庫存已更新
5. 檢查盤點記錄和變更日誌

### 端到端測試

#### 完整銷售流程
1. 用戶點餐（檢查缺貨品項是否禁用）
2. 加入購物車
3. 結帳付款
4. 驗證庫存自動扣減
5. 檢查品項是否變為缺貨

#### 完整菜單管理流程
1. 新增品項
2. 設定初始庫存
3. 驗證品項出現在菜單
4. 驗證庫存記錄已建立
5. 編輯品項
6. 驗證修改生效

### 手動測試清單

**盤點功能**：
- [ ] 盤點所有品項（部分增加、部分減少）
- [ ] 驗證差異計算正確
- [ ] 提交後檢查庫存是否更新
- [ ] 檢查盤點記錄是否儲存
- [ ] 檢查變更日誌是否正確

**缺貨禁止點餐**：
- [ ] 將品項庫存設為 0
- [ ] 驗證菜單上顯示「已售完」
- [ ] 驗證點擊時出現 Toast
- [ ] 驗證品項變灰且 grayscale

**自動扣減**：
- [ ] 完成一筆訂單
- [ ] 檢查庫存是否扣減
- [ ] 檢查變更日誌是否記錄
- [ ] 連續完成 5 筆訂單，驗證庫存正確

**新增品項**：
- [ ] 新增一個新品項
- [ ] 設定初始庫存
- [ ] 驗證品項出現在菜單
- [ ] 驗證可以正常點餐
- [ ] 驗證庫存扣減正常

---

## 實作順序

### 階段 1：基礎架構（1-2 天）

#### 任務 1：更新 IndexedDB Schema
- [ ] 在 `database.ts` 中新增 `stockChangeLogs` 表
- [ ] 在 `database.ts` 中新增 `stocktakeRecords` 表
- [ ] 升級版本號到 `version(3)`
- [ ] 新增 CRUD 函數：
  - `addStockChangeLog()`
  - `queryStockChangeLogs()`
  - `addStocktakeRecord()`
  - `getStocktakeRecords()`

#### 任務 2：創建 InventoryService
- [ ] 創建 `pos/src/services/InventoryService.ts`
- [ ] 實作 `processOrderStockDeduction()`
- [ ] 實作 `logStockChange()`
- [ ] 實作 `submitStocktake()`
- [ ] 實作 `getStockChangeLogs()`
- [ ] 實作 `checkStockAvailability()` (可選)

#### 任務 3：擴展 InventoryStore
- [ ] 新增 `setStock(itemId, quantity)` 方法
- [ ] 確保 `decreaseStock()` 方法正常運作

---

### 階段 2：自動扣減與日誌（1-2 天）

#### 任務 4：整合自動扣減到結帳流程
- [ ] 修改 `CheckoutModal.vue` 的 `handlePayment()`
- [ ] 在 `addOrder()` 後調用 `processOrderStockDeduction()`
- [ ] 添加錯誤處理（顯示警告但允許訂單完成）
- [ ] 測試多品項訂單的扣減

#### 任務 5：實作變更日誌查詢 UI（可選）
- [ ] 創建 `StockChangeLogModal.vue`
- [ ] 實作日期範圍篩選
- [ ] 實作按品項篩選
- [ ] 實作按變更類型篩選
- [ ] 整合到 InventoryModal 的第五個標籤頁

---

### 階段 3：禁止缺貨點餐（半天）

#### 任務 6：修改 MenuItemCard 組件
- [ ] 新增 `isOutOfStock` computed
- [ ] 新增 `isLowStock` computed
- [ ] 添加缺貨視覺效果（變灰 + grayscale）
- [ ] 添加「已售完」徽章
- [ ] 添加「剩餘 X 串」低庫存徽章
- [ ] 點擊時檢查庫存，缺貨顯示 Toast

#### 任務 7：測試缺貨行為
- [ ] 手動將品項庫存設為 0
- [ ] 驗證菜單顯示正確
- [ ] 驗證點擊行為正確

---

### 階段 4：批次盤點功能（1-2 天）

#### 任務 8：創建 StocktakeModal 組件
- [ ] 創建 `pos/src/components/inventory/StocktakeModal.vue`
- [ ] 實作品項列表顯示（系統庫存 + 輸入框）
- [ ] 實作差異自動計算
- [ ] 實作差異視覺標記（紅色/綠色）
- [ ] 實作提交邏輯
- [ ] 實作差異較大時的二次確認（可選）

#### 任務 9：整合盤點功能
- [ ] 在 `InventoryModal.vue` 新增「盤點」標籤頁
- [ ] 添加「開始盤點」按鈕
- [ ] 測試盤點流程

---

### 階段 5：動態菜單管理（2-3 天）

#### 任務 10：創建 MenuService
- [ ] 創建 `pos/src/services/MenuService.ts`（或整合到 database.ts）
- [ ] 實作 `addMenuItem()`
- [ ] 實作 `updateMenuItem()`
- [ ] 實作 `deleteMenuItem()`（軟刪除）
- [ ] 實作 `syncMenuToInventory()`

#### 任務 11：修改 ConfigStore
- [ ] 將 `menuItems` 改為從 IndexedDB 載入
- [ ] 新增 `loadMenuItems()` 方法
- [ ] 新增 `toggleMenuItem()` 方法
- [ ] 確保應用啟動時載入菜單

#### 任務 12：創建菜單管理 UI
- [ ] 創建 `MenuManagementModal.vue`
- [ ] 創建 `AddMenuItemForm.vue`
- [ ] 實作品項列表顯示（按分類）
- [ ] 實作新增品項表單
- [ ] 實作編輯品項表單
- [ ] 實作啟用/停用切換

#### 任務 13：整合到設定頁面
- [ ] 在 `SettingsModal.vue` 新增「菜單管理」標籤頁
- [ ] 測試新增/編輯/停用流程

---

### 階段 6：測試與優化（1-2 天）

#### 任務 14：完整測試
- [ ] 執行手動測試清單
- [ ] 測試邊界情況（庫存為負、超大數量等）
- [ ] 測試多設備同步（如果適用）
- [ ] 效能測試（菜單渲染速度）

#### 任務 15：文件更新
- [ ] 更新 `spec.md`（標記 Phase 2 完成）
- [ ] 更新 `task.md`（記錄實作完成）
- [ ] 更新 `CLAUDE.md`（更新當前狀態）
- [ ] 創建測試清單（類似 Phase 1 的 INVENTORY-TESTING-CHECKLIST.md）

---

## 預估時間表

| 階段 | 任務 | 預估時間 |
|------|------|----------|
| 階段 1 | 基礎架構 | 1-2 天 |
| 階段 2 | 自動扣減與日誌 | 1-2 天 |
| 階段 3 | 禁止缺貨點餐 | 0.5 天 |
| 階段 4 | 批次盤點功能 | 1-2 天 |
| 階段 5 | 動態菜單管理 | 2-3 天 |
| 階段 6 | 測試與優化 | 1-2 天 |
| **總計** | | **7-12 天** |

---

## 風險與依賴

### 技術風險

1. **IndexedDB 容量限制**
   - 風險：變更日誌持續累積可能超過配額
   - 緩解：實作資料清理策略（保留最近 90 天）

2. **庫存扣減與訂單的原子性**
   - 風險：訂單成功但庫存扣減失敗
   - 緩解：已選擇「允許訂單完成」策略，可手動盤點修正

3. **ConfigStore 重新載入的效能影響**
   - 風險：新增品項後重新載入可能導致UI閃爍
   - 緩解：使用局部更新而非完全重新載入

### 依賴項

- ✅ Phase 1 庫存管理系統已完成
- ✅ InventoryStore 已有 `decreaseStock()` 方法
- ✅ database.ts 架構已存在
- ⏳ MenuItemCard 組件需要修改
- ⏳ CheckoutModal 需要整合扣減邏輯

---

## 成功標準

### 功能完整性
- ✅ 所有訂單自動扣減庫存
- ✅ 所有庫存變更都有日誌記錄
- ✅ 缺貨品項完全無法點餐
- ✅ 盤點功能可正常使用
- ✅ 可以新增/編輯/停用品項

### 效能指標
- ✅ 菜單渲染時間 < 100ms
- ✅ 庫存檢查不延遲點擊響應
- ✅ 盤點提交時間 < 2 秒

### 用戶體驗
- ✅ 缺貨品項視覺明確
- ✅ 盤點介面直觀易用
- ✅ 新增品項流程簡潔
- ✅ 錯誤訊息清晰

---

**設計文件結束**
