# 夯肉 HANGROU POS 系統規格書

> **版本**：v1.3
> **最後更新**：2026-02-17
> **狀態**：Week 7 庫存管理系統完成（Phase 1），Vue 3 專案開發中

---

## 📋 目錄

1. [專案概述](#專案概述)
2. [核心功能需求](#核心功能需求)
3. [技術架構](#技術架構)
4. [當前架構設計](#當前架構設計)
5. [資料結構設計](#資料結構設計)
6. [UI/UX 設計](#uiux-設計)
7. [列印機整合](#列印機整合)
8. [硬體需求](#硬體需求)

---

## 專案概述

### 專案資訊
- **專案名稱**：夯肉 HANGROU iPad POS 系統
- **設備平台**：iPad 9 (10.2吋，2021年及後續機型) - 使用 Chrome 瀏覽器
- **技術堆疊**：Vue 3 + TypeScript + Pinia + Vant 4
- **業務類型**：日式炭火燒烤夜市攤位
- **目標使用者**：店內工作人員
- **Phase 1 範圍**：本地資料庫、現金付款、基礎功能、Web 版

### 專案目標
開發一款專為夜市燒烤攤位設計的 iPad POS 點餐系統，簡化點餐、結帳、出單流程，提供銷售資料分析功能，提升營運效率。

### Phase 1 特色
- ✅ **Vue 3 開發**：學習曲線平緩，開發效率高
- ✅ **Web 優先**：在 iPad Chrome 瀏覽器上運作
- ✅ **完全本地運作**：使用 IndexedDB 本地資料庫，不需網路連線
- ✅ **簡化付款流程**：Phase 1 專注於現金付款，快速上手
- ✅ **核心功能優先**：點餐、結帳、列印、統計四大核心功能
- ✅ **成本優化**：無需資料庫費用、無需 App 上架費用

---

## 核心功能需求

### 1. 點餐系統 (Order Taking)

#### 1.1 選單展示
- **網格化選單佈局**：類似 dudoo 系統，大圖示卡片展示
- **分類管理**：
  - 🐔 雞肉類 / 🐂 牛肉類 / 🐖 豬肉類 / 🥬 蔬菜類
  - 🍢 經典串燒 / 🍺 飲料類 / 🍚 主食/配菜
- **菜品資訊展示**：名稱、價格（NT$）
- **快速篩選**：支援按分類、價格、熱銷快速篩選

#### 1.2 點餐操作
- **點擊加單**：點擊菜品卡片新增到訂單
- **數量調整**：支援 +/- 按鈕、直接輸入、長按快速增加
- **規格選擇**（Phase 2）：
  - 辣度：不辣、微辣、中辣、特辣
  - 蔥/蒜/醬：正常、多、少、去
  - 飲料規格：溫度（冰/熱）、冰塊（正常/少/去）、甜度（全/少/半/微/無）
- **購物車管理**：即時顯示、修改、刪除、清空功能

#### 1.3 折扣優惠系統
- **單一品項折扣**：買幾串折多少（例如：烤香菇買3串折$5）
- **分類折扣**：同分類商品達到數量後折扣
- **總數量折扣**：購物車總數達到數量後折扣
- **依價格折扣**（2026-02-14 新增）：根據品項價格設定折扣（例如：買3串 $35 的品項折$5）
- **品項折扣**（Phase 2）：點擊品項時設定金額折扣
- **手動折扣**：快速折扣按鈕（-$10、-$20、-$50）與自訂金額
- **折扣規則使用次數顯示**（2026-02-14 新增）：
  - 購物車顯示「N 個優惠生效中」
  - 結帳畫面詳細列出各規則名稱及使用次數（如：「購買 3 串烤香菇 x2 -$10」）
  - 訂單明細完整顯示各折扣規則應用情況

### 2. 結帳系統 (Checkout)

#### 2.1 付款方式（Phase 1 現金為主）
- **現金付款**：
  - 輸入實收金額（僅允許輸入數字）
  - 自動計算找零
  - 支援快速金額按鈕（$100, $500, $1000 累加）
  - 「💰 收全額」一鍵填入應收總額
  - 「🗹️ 歸零」清除輸入

**未來擴展**（Phase 4）：LINE Pay、街口支付、悠遊卡/一卡通、信用卡讀卡機整合

#### 2.2 結帳流程
點餐完成 → 確認訂單 → 輸入實收金額 → 完成付款 → 自動列印廚房單/小票

### 3. 出單系統 (Printing)

#### 3.1 列印機類型
- **廚房列印機**：58-80mm 熱感式，支援 Wi-Fi/Ethernet
- **櫃台小票機**：58-80mm 熱感式，支援 Wi-Fi/Ethernet

#### 3.2 列印內容

**廚房單**：訂單號、時間戳、菜品清單（按類別分組）、數量、特殊要求、製作優先級

**客戶小票**：店鋪資訊、訂單號/日期時間、菜品明細、折扣明細、總金額、付款方式、感謝語

#### 3.3 自動列印規則
- **立即列印模式**：結帳後自動列印
  - 廚房單 → 廚房列印機（1 台）
  - 客戶小票 → 櫃台列印機（1 台）
- **重新列印功能**：手動重新列印功能

### 4. 銷售統計 (Sales Analytics)

#### 4.1 即時統計
- **今日營業額**：即時顯示當日總營收（原價）
- **訂單數量**：已完成訂單總數
- **平均客單價**：總營業額 / 訂單數
- **時段分析**：每小時營業額熱力圖

#### 4.2 銷售報表
- **日報表**：原價營業額、折扣明細、訂單數、熱銷商品 TOP 10
- **週報表**：7天營業額趨勢、同比成長
- **月報表**：月度營收、銷售趨勢、商品排行
- **歷史帳查詢**（Phase 2）：任意日期/日期範圍查詢
- **每日結帳條**（Phase 2）：營業統計、銷售明細、匯出功能

#### 4.3 庫存管理系統（Phase 3 - Phase 1 已完成 2026-02-17）

**已完成功能（Phase 1）**：

##### 1. 庫存進貨管理
- ✅ 手動新增進貨數量
- ✅ 記錄供應商名稱（自由輸入）
- ✅ 記錄進貨日期
- ✅ 記錄進貨價格（選填）
- ✅ 支援 6 種單位：串、瓶、公斤、份、個、盒
- ✅ 備註欄位（選填）
- ✅ 進貨後自動更新庫存

##### 2. 初始庫存設定
- ✅ 首次使用自動彈出設定 Modal
- ✅ 批量設定所有 14 個品項
- ✅ 為每個品項選擇單位
- ✅ 驗證至少一個品項有庫存
- ✅ 儲存到 IndexedDB 和 Pinia Store

##### 3. 庫存總覽
- ✅ 統計卡片（總品項、有庫存、低庫存、無庫存）
- ✅ 顯示所有品項的當前庫存和單位
- ✅ 低庫存視覺標記（黃色背景、標籤）
- ✅ 無庫存視覺標記（紅色背景、標籤）
- ✅ 庫存排序（低庫存優先）

##### 4. 進貨歷史
- ✅ 進貨記錄列表顯示
- ✅ 按品項篩選
- ✅ 按供應商搜尋
- ✅ 按日期範圍查詢
- ✅ 進貨統計（記錄數、總數量、總金額）
- ✅ 重置篩選功能

##### 5. 低庫存預警
- ✅ 安全庫存設定（Console API：`useInventoryStore().setSafeStock(itemId, safeStock)`）
- ✅ 低庫存品項自動計算
- ✅ 主頁面徽章提示（顯示低庫存數量）
- ✅ Modal 內詳細提示（前 3 個品項）
- ✅ 視覺標記（黃色背景、「低庫存」標籤）

**待開發功能（Phase 2/3）**：

##### 6. 自動庫存扣減（Phase 2）
- [ ] 銷售後自動扣減庫存
- [ ] 根據訂單明細精確扣減
- [ ] 庫存變更日誌

##### 7. 庫存預警強化（Phase 2）
- [ ] 缺貨商品標記
- [ ] 庫存不足時無法點餐
- [ ] 菜單上即時顯示庫存

##### 8. 庫存盤點功能（Phase 2）
- [ ] 定期盤點功能
- [ ] 盤點差異報表
- [ ] 損耗記錄

##### 9. 庫存報表（Phase 3）
- [ ] 庫存總覽儀表板
- [ ] 進銷存報表
- [ ] 庫存周轉率分析
- [ ] 滯銷品項識別
- [ ] 成本分析

---

## 技術架構

### 技術堆疊

```javascript
{
  // 開發環境
  "nodeVersion": "24.13.1",  // 必要版本（Vite 5 需求）

  // 前端框架
  "framework": "Vue 3",
  "language": "TypeScript",

  // 開發工具
  "buildTool": "Vite 5",

  // 狀態管理
  "stateManagement": "Pinia",

  // UI 組件庫
  "uiLibrary": "Vant 4",

  // 本地資料庫
  "database": "IndexedDB",
  "dbWrapper": "Dexie.js",

  // 列印功能
  "printing": "ESC/POS 協定",
  "printerConnection": "Wi-Fi / Ethernet",

  // 部署
  "deployment": "Vercel / Netlify / 靜態託管"
}
```

### Vue 3 的優勢

**開發體驗**：
- ✅ 學習曲線平緩，語法直觀易學
- ✅ Composition API 強大且靈活
- ✅ 單文件組件（SFC）開發體驗佳
- ✅ 中文文檔和社區資源豐富

**技術優勢**：
- ✅ 完整的 TypeScript 支援
- ✅ 優秀的生態系統（Vant、Pinia、VueUse）
- ✅ 效能優異，體積更小
- ✅ Vite 建構速度極快

**適合 POS 系統**：
- ✅ 表單處理簡潔（付款、數量輸入）
- ✅ 雙向綁定方便（購物車即時更新）
- ✅ 移動端組件完善（Vant UI）

### 方案優勢

**開發優勢**：
- 開發快速，成本最低
- 完全離線運作，不需網路
- 無需額外資料庫費用
- 無需伺服器維護

**營運優勢**：
- 資料完全自主控制
- 適合單機使用
- Web 版無需 App 審核
- 更新部署快速

---

## 當前架構設計

### appState 統一狀態物件

原型重構後已建立統一的 `appState` 物件，將所有狀態分組管理：

```javascript
const appState = {
    // 設定與配置
    config: {
        menuItems,      // 選單品項資料
        categoryNames,  // 分類名稱對應
        discountTypes   // 折扣類型定義
    },

    // 購物車狀態
    cart: {
        items: [],              // 購物車品項列表
        currentCategory: 'all', // 當前選中的分類
        orderCount: 1           // 訂單編號計數器
    },

    // 規格選擇狀態
    spec: {
        currentItem: null,      // 當前選擇的品項
        qty: 1,                 // 數量
        spicy: '不辣',          // 辣度
        onion: '',              // 蔥
        garlic: '',             // 蒜
        sauce: '',              // 醬
        custom: [],             // 客製化標籤
        drinkTemp: '冰',        // 飲料溫度
        iceLevel: '正常冰',     // 冰塊等級
        sugarLevel: '全糖'      // 甜度等級
    },

    // 折扣狀態
    discount: {
        current: 0,             // 當前手動折扣金額
        reason: '',             // 折扣原因
        rules: [],              // 折扣規則列表
        editingId: null         // 正在編輯的規則 ID
    },

    // 營業日與統計
    business: {
        businessDate: '',       // 營業日期 (YYYY-MM-DD)
        dailyStats: {},         // 日統計
        weeklyStats: {},        // 週統計
        monthlyStats: {}        // 月統計
    },

    // UI 狀態
    ui: {
        pendingCartUpdateFrame: null,  // 購物車更新動畫幀
        cartNeedsUpdate: false,        // 購物車是否需要更新
        currentEditIndex: -1           // 當前編輯的品項索引
    }
};
```

### StateManager 工具

提供統一的狀態存取函數：

```javascript
const StateManager = {
    get(path) {
        return path.split('.').reduce((obj, key) => obj?.[key], appState);
    },

    set(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((obj, key) => obj[key], appState);
        target[lastKey] = value;
    },

    push(path, item) {
        const array = this.get(path);
        if (Array.isArray(array)) {
            array.push(item);
        }
    },

    removeFrom(path, index) {
        const array = this.get(path);
        if (Array.isArray(array) && index >= 0 && index < array.length) {
            array.splice(index, 1);
        }
    }
};
```

### Utils 工具函數

```javascript
const Utils = {
    formatCurrency(amount) {
        return `$${amount.toLocaleString()}`;
    },

    formatDate(date) {
        return date.replace(/-/g, '');
    },

    generateOrderNumber(businessDate, orderCount) {
        const dateStr = businessDate.replace(/-/g, '');
        return `#${dateStr}${String(orderCount).padStart(3, '0')}`;
    },

    getCartTotal(cart) {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    getCartTotalCount(cart) {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }
};
```

### 常數定義

```javascript
const CONSTANTS = {
    TOUCH_TAP_THRESHOLD: 800,   // 觸控判斷為點擊的時間閾值 (ms)
    SCROLL_THRESHOLD: 10,       // 判斷為滾動的移動距離 (px)
    VIBRATION_DURATION: 10,     // 觸覺回饋震動時間 (ms)
    MAX_REPORT_DAYS: 7,         // 測試資料生成天數
    CATEGORY_ALL: 'all'         // 全部分類的標識
};
```

---

## 資料結構設計

### IndexedDB 資料庫

```javascript
const DB_STRUCTURE = {
  name: 'HangroPOSDB',
  version: 2,
  stores: [
    { name: 'categories', keyPath: 'id', indexes: ['sortOrder', 'active'] },
    { name: 'items', keyPath: 'id', indexes: ['categoryId', 'active', 'price'] },
    { name: 'orders', keyPath: 'id', indexes: ['createdAt', 'orderStatus', 'date'] },
    { name: 'dailyStats', keyPath: 'date', indexes: ['createdAt'] },
    { name: 'discountRules', keyPath: 'id', indexes: ['type', 'itemId', 'categoryId', 'active'] },
    { name: 'inventory', keyPath: 'itemId', indexes: ['currentStock', 'lastRestockDate', '*unit'] },
    { name: 'restockHistory', keyPath: 'id', indexes: ['itemId', 'restockDate', 'supplierName', 'createdAt'] },
    { name: 'dailyCheckout', keyPath: 'date', indexes: ['checkoutTime'] },
    { name: 'settings', keyPath: 'key' }
  ]
};
```

### 菜品資料結構

```javascript
{
  id: "item_chicken_skewer",
  categoryId: "category_chicken",
  name: "雞肉串",
  description: "新鮮雞腿肉醃製",
  price: 50,
  image: "images/menu/chicken-skewer.jpg",
  options: {
    spicy: ["不辣", "微辣", "中辣", "特辣"],
    custom: ["加蔥", "去蔥", "多醬", "少醬", "去冰", "少冰"]
  },
  active: true,
  createdAt: "2026-01-26T10:00:00Z",
  updatedAt: "2026-01-26T10:00:00Z"
}
```

### 訂單資料結構

```javascript
{
  orderNumber: "#20260126001",    // 訂單編號（格式：#YYYYMMDD###）
  items: [
    {
      itemId: "item_chicken_skewer",
      menuItem: {                  // 完整選單品項資料
        id: "item_chicken_skewer",
        name: "雞肉串",
        category: "chicken",
        price: 50,
        // ... 其他欄位
      },
      qty: 2,
      spicy: "中辣",
      onion: "蔥多",
      garlic: "蒜多",
      sauce: "",
      custom: ["蔥多", "蒜多"],
      itemDiscount: 0,
      finalPrice: 50               // 單價（品項折扣後）
    }
  ],
  subtotal: 260,                   // 小計（品項折扣後）
  itemDiscountTotal: 0,            // 品項折扣總額
  autoDiscount: 0,                 // 自動折扣金額
  discountDetails: [               // 折扣規則明細（2026-02-14 新增）
    {
      ruleId: 1,
      description: "購買 3 串烤香菇 x2",  // 顯示使用次數
      amount: 10
    }
  ],
  manualDiscount: 0,               // 手動折扣金額
  totalDiscount: 0,                // 總折扣（品項 + 自動 + 手動）
  total: 260,                      // 應收總計
  paidAmount: 1000,                // 實收金額
  change: 740,                     // 找零
  timestamp: "2026-01-26T11:35:00Z",  // 訂單時間戳
  businessDate: "2026-01-26"       // 營業日期
}
```

### 折扣規則資料結構

```javascript
{
  id: 1,
  type: "item",              // "item" | "category" | "total" | "price"
  itemId: "item_mushroom",   // 單一品項折扣時使用
  categoryId: "category_chicken",  // 分類折扣時使用
  priceThreshold: 35,        // 依價格折扣時使用（2026-02-14 新增）
  quantity: 3,               // 購買數量
  discountAmount: 5,         // 折扣金額
  active: true,
  createdAt: "2026-01-26T10:00:00Z",
  updatedAt: "2026-01-26T10:00:00Z"
}
```

**折扣類型說明**：
- `item`：單一品項折扣，根據特定品項數量
- `category`：分類折扣，根據特定分類品項總數量
- `total`：總數量折扣，根據購物車所有品項總數量
- `price`：依價格折扣，根據特定價格的品項數量（2026-02-14 新增）

**折扣規則使用次數計算**（2026-02-14 新增）：
```javascript
// 計算使用次數
const times = Math.floor(qualifiedQty / rule.quantity)
const discountAmount = times * rule.discountAmount

// 生成描述時加上次數
let description = `購買 ${rule.quantity} 串${rule.itemName || '未知品項'}`
if (times > 1) {
  description += ` x${times}`  // 例如：「購買 3 串烤香菇 x2」
}
```

### 每日統計資料結構

```javascript
{
  date: "2026-01-26",
  totalRevenue: 9000,        // 原價營業額（未折扣）
  totalDiscount: 440,        // 總折扣金額
  orderCount: 42,
  paymentMethods: {
    "cash": 8560
  },
  hourlyData: {
    "17": 800,
    "18": 2100,
    "19": 3200,
    "20": 1800,
    "21": 660
  },
  itemSales: {
    "item_beef": {
      name: "牛五花",
      quantity: 25,
      revenue: 3000,
      discount: 150
    }
  },
  categorySales: {
    "beef": 3500,
    "pork": 2100,
    "chicken": 1800,
    "vegetable": 1160
  },
  createdAt: "2026-01-26T23:59:59Z"
}
```

### 庫存資料結構（Phase 1 已實現 - 2026-02-17）

#### 庫存記錄 (Inventory)

```typescript
{
  itemId: 1,                      // 品項 ID（與 MenuItem.id 一致，作為主鍵）
  itemName: "牛五花",             // 品項名稱
  currentStock: 100,              // 當前庫存數量
  unit: "串",                     // 庫存單位（"串" | "瓶" | "公斤" | "份" | "個" | "盒"）
  safeStock: 50,                  // 安全庫存量（選填，用於低庫存預警）
  lastRestockDate: "2026-02-15",  // 最後進貨日期（選填）
  createdAt: "2026-02-17T10:00:00Z",  // 建立時間
  updatedAt: "2026-02-17T14:30:00Z"   // 更新時間
}
```

**欄位說明**：
- `itemId`：主鍵，對應選單品項 ID
- `unit`：支援 6 種單位，不支援單位換算（YAGNI 原則）
- `safeStock`：用於低庫存預警，可透過 Console API 設定
- `lastRestockDate`：最後一次進貨日期，自動更新

#### 進貨記錄 (RestockRecord)

```typescript
{
  id: "restock_1708156800000_a3b4",  // 進貨記錄 ID（格式：restock_timestamp_random）
  itemId: 1,                          // 品項 ID
  itemName: "牛五花",                 // 品項名稱
  quantity: 50,                       // 進貨數量
  unit: "串",                         // 單位
  supplierName: "XX肉品",             // 供應商名稱（自由輸入）
  costPrice: 5000,                    // 進貨價格（選填）
  restockDate: "2026-02-17",          // 進貨日期
  note: "品質良好",                   // 備註（選填）
  createdAt: "2026-02-17T14:30:00Z"   // 建立時間
}
```

**欄位說明**：
- `id`：自動生成，格式為 `restock_timestamp_random`
- `supplierName`：自由輸入，不需預建供應商資料庫（Phase 1 簡化設計）
- `costPrice`：選填，用於未來成本分析
- `note`：備註欄位，最多 200 字

#### 低庫存品項 (LowStockItem)

```typescript
{
  itemId: 1,                    // 品項 ID
  itemName: "牛五花",           // 品項名稱
  currentStock: 30,             // 當前庫存
  safeStock: 50,                // 安全庫存
  unit: "串",                   // 單位
  difference: 20                // 差額（safeStock - currentStock）
}
```

**計算邏輯**：
- 僅當 `safeStock` 有設定且 `currentStock < safeStock` 時才列為低庫存
- 按 `difference` 降序排序，差額越大優先度越高
- 主頁面徽章顯示低庫存品項數量
- Modal 內顯示前 3 個低庫存品項

#### 進貨查詢選項 (RestockQueryOptions)

```typescript
{
  itemId?: number,              // 按品項篩選（選填）
  supplierName?: string,        // 按供應商搜尋（選填）
  startDate?: string,           // 開始日期（YYYY-MM-DD，選填）
  endDate?: string              // 結束日期（YYYY-MM-DD，選填）
}
```

**查詢邏輯**：
- 所有參數皆為選填，可組合使用
- `supplierName` 支援模糊搜尋（包含即可）
- 日期範圍為閉區間（含 startDate 和 endDate）
- 結果按 `createdAt` 降序排序（最新記錄優先）

---

## UI/UX 設計

### 設計風格

#### 配色方案
```css
--primary-color: #FF6B35;      /* 活力橙紅 */
--secondary-color: #FF8C42;    /* 溫暖橙色 */
--accent-color: #2D3436;       /* 深灰黑 */
--success-color: #00B894;      /* 成功/完成 */
--warning-color: #FDCB6E;      /* 警告/待處理 */
--danger-color: #D63031;       /* 錯誤/刪除 */
--info-color: #0984E3;         /* 資訊 */
```

#### 字型系統
- **中文**：Noto Sans TC（Google Fonts）
- **數字**：Roboto（清晰易讀）
- **字級**：24-28px(大標)、18-20px(標)、16px(本文)、14px(說明)、12px(輔助)

### 主畫面佈局（iPad 10.2 吋）

```
┌─────────────────────────────────────────┐
│  夯肉 HANGROU    [設定] [報表] [登出]   │
├─────────────────────────────────────────┤
│  [🐔全部] [🐂牛肉] [🐖豬肉] [🥬蔬菜]     │
│  ┌────────┐ ┌────────┐ ┌────────┐       │
│  │ 圖片   │ │ 圖片   │ │ 圖片   │       │
│  │ 品項名 │ │ 品項名 │ │ 品項名 │       │
│  │  $50  │ │ $120  │ │  $80  │       │
│  └────────┘ └────────┘ └────────┘       │
├─────────────────────────────────────────┤
│ 目前訂單              [結帳] [清空]     │
│ ┌────────────────────────────────────┐  │
│ │ 品項 x2  $100  [刪除]              │  │
│ │ 品項 x1  $120  [刪除]              │  │
│ ├────────────────────────────────────┤  │
│ │ 總計：  4件    $260                │  │
│ └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### 互動設計原則
1. **大按鈕設計**：最小點擊區域 44x44 pt
2. **視覺回饋**：點擊時提供即時視覺或觸覺回饋
3. **層次分明**：使用卡片、陰影、顏色區分
4. **操作簡化**：減少點擊次數，常用功能一鍵觸達
5. **資訊密度適中**：避免過度擁擠，保持介面清晰
6. **觸控優化**：
   - 禁止雙指縮放和雙擊放大
   - 防止誤觸導致畫面縮放
   - 僅允許單指點擊和滾動
7. **Modal 彈窗設計**：
   - 使用 Flexbox 佈局
   - 最大高度限制為 90vh
   - Header 固定不縮小（`flex-shrink: 0`）
   - Body 自動填滿並可滾動（`flex: 1; overflow-y: auto;`）

---

## 列印機整合

### ESC/POS 協定

支援標準 ESC/POS 協定的網路列印機，通過 TCP/IP 連接。

**廚房單格式**：
```
=================================
  夯肉 HANGROU - 廚房單
=================================
訂單號：#20260126001
時間：2026-01-26 19:35
---------------------------------
雞肉串 x2
牛五花 x1
烤玉米 x1
=================================
```

**客戶小票格式**：
```
================================
  夯肉 HANGROU
  台北市信義區某街道
  電話：0963-261-613
================================
訂單號：#20260126001
日期：2026-01-26 19:35

雞肉串         x2    $100
牛五花         x1    $120
烤玉米         x1     $40
折扣優惠              -$0
———————————————————
小計：                $260
付款方式：            現金
實收：               $1000
找零：                $740
================================
感謝光臨！
下次再見！
================================
```

### 支援的列印機型號
- **Epson TM-m30 / TM-m30II**（推薦，支援 Wi-Fi/Ethernet）
- **Star Micronics mC-Print3**
- **XPrinter XP-Q800F**
- **Goojprt 58mm/80mm 熱感式列印機**

### 列印機設定
- 廚房列印機 IP 位址
- 櫃台列印機 IP 位址
- 列印機連接埠（預設 9100）
- 測試連線功能

---

## 硬體需求

### 必備硬體

#### iPad 設備
- **型號**：iPad 9 (10.2吋，2021)
- **儲存**：至少 64GB
- **網路**：Wi-Fi（可選 Cellular）
- **數量**：1 台（櫃檯點餐使用）

#### 列印機
- **廚房列印機（58mm 熱感式）**：Epson TM-m30II 或 XPrinter XP-Q800F
- **櫃檯小票機（58mm/80mm 熱感式）**：同上或獨立設備
- **連接**：Wi-Fi / Ethernet
- **數量**：2 台（廚房 1 台 + 櫃檯 1 台）

#### 網路設備
- **路由器**：支援 5GHz Wi-Fi 6
- **網路交換器**（如使用有線列印機）
- **UPS 不斷電系統**

### 選用硬體
- **iPad 支架**：桌面固定支架
- **觸控筆**：Apple Pencil 或第三方
- **掃描槍**：用於會員卡掃描（未來擴展）
- **讀卡機**：信用卡/悠遊卡讀卡機（未來擴展）
- **現金抽屜**：與列印機連動

---

## 相關文件

- [task.md](./task.md) - 開發任務與進度規劃
- [VUE3-MIGRATION-GUIDE.md](./VUE3-MIGRATION-GUIDE.md) - Vue 3 遷移指南
- [VUE3-QUICKSTART.md](./VUE3-QUICKSTART.md) - Vue 3 快速開始
- [REFACTORING-SUMMARY.md](./REFACTORING-SUMMARY.md) - 狀態管理重構總結

---

**版本**：v1.3
**建立日期**：2026-02-10
**最後更新**：2026-02-17
**維護者**：Claude Code Assistant
**更新內容**：
- Week 7 庫存管理系統完整實現（Phase 1）
- 新增庫存管理功能詳細說明（庫存進貨、初始設定、總覽、歷史、預警）
- 新增庫存資料結構定義（Inventory、RestockRecord、LowStockItem、RestockQueryOptions）
- 更新 IndexedDB schema（inventory 和 restockHistory 表）
- 標記 Phase 1 已完成，Phase 2/3 待開發
