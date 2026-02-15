# 夯肉 POS 系統 Vue 3 + Vite 遷移實施計畫

> **任務**：將 prototype.html（6842 行）重構為現代化 Vue 3 + TypeScript + Pinia 專案
>
> **建立日期**：2026-02-13
>
> **預計時程**：4 階段，共 8 週

---

## 📋 執行摘要

### 當前狀態分析

**原型架構**（已完成深入分析）：
- **6842 行單檔案**：HTML + CSS + JavaScript 混合
- **60+ 核心函數**：購物車、結帳、規格選擇、折扣計算、報表統計
- **appState 統一狀態管理**：6個模組（config/cart/spec/discount/business/ui）
- **觸控優化完成**：touchstart 事件、防抖機制、視覺+觸覺回饋
- **13個模態視窗**：規格選擇、結帳、報表、折扣設定等
- **資料持久化**：localStorage（businessData_${date}）

**功能完整性**：✅ 100% 完成
- 點餐系統（分類、菜單、規格選擇、品項折扣）
- 購物車（增減、刪除、編輯規格）
- 折扣系統（品項折扣 + 3種自動折扣 + 手動折扣）
- 結帳流程（統一規格、快速金額、找零計算）
- 報表統計（日/週/月報表、TOP10、折扣明細、CSV匯出）
- 訂單明細（折疊、搜尋、批次操作）
- 觸控優化（零延遲響應、震動回饋）

---

## 🎯 遷移目標

### 技術架構升級

**從**：單檔案 HTML + Vanilla JS + 全域變數
**到**：Vue 3 + TypeScript + Pinia + Vite + 組件化

### 關鍵提升

1. **可維護性**：單檔案 6842 行 → 模組化組件（30+ 組件）
2. **型別安全**：JavaScript → TypeScript（完整型別定義）
3. **狀態管理**：全域變數 → Pinia Stores（6個 stores）
4. **程式碼複用**：重複邏輯 → Composables（7個 hooks）
5. **開發體驗**：手動 DOM 操作 → 響應式宣告式渲染
6. **未來擴展**：預留 IndexedDB、ESC/POS 列印、Capacitor 打包介面

### 業務保障

- ✅ **100% 功能對等**：所有業務邏輯完整遷移
- ✅ **效能提升**：觸控響應 < 200ms，渲染優化
- ✅ **資料相容**：localStorage 格式保持一致，確保平滑過渡

---

## 🏗️ 目標架構設計

### 目錄結構

```
pos/
├── src/
│   ├── components/          # 30+ 組件
│   │   ├── menu/           # 菜單相關（MenuGrid, MenuItem, CategoryTabs）
│   │   ├── cart/           # 購物車相關（CartSidebar, CartItem, CartFooter）
│   │   ├── modals/         # 6個模態視窗（Spec, Checkout, Reports, Settings, OrderList, DiscountRules）
│   │   ├── spec/           # 規格選擇子組件（SpicyButtons, SeasoningButtons, DrinkOptions）
│   │   ├── checkout/       # 結帳子組件（OrderSummary, PaymentInput, QuickAmountButtons）
│   │   ├── reports/        # 報表子組件（DailyReport, TopSellingItems, OrderDetails）
│   │   └── common/         # 公共組件（BaseButton, BaseModal, LoadingSpinner）
│   │
│   ├── stores/             # 6個 Pinia Stores
│   │   ├── cart.ts         # 購物車狀態（items, subtotal, totalQuantity）
│   │   ├── spec.ts         # 規格選擇狀態（currentItem, qty, spicy, pepper, drink options）
│   │   ├── discount.ts     # 折扣狀態（rules, autoDiscount, manualDiscount）
│   │   ├── business.ts     # 營業統計（dailyStats, orders, reports）
│   │   ├── ui.ts           # UI狀態（模態視窗顯示）
│   │   └── config.ts       # 設定狀態（menuItems, categoryNames）
│   │
│   ├── composables/        # 7個可複用 Hooks
│   │   ├── useTouch.ts     # 觸控優化（touchstart/move/end 處理）
│   │   ├── useDiscount.ts  # 折扣計算邏輯
│   │   ├── useOrderNumber.ts  # 訂單編號產生（#YYYYMMDD###）
│   │   ├── useStorage.ts   # localStorage 封裝
│   │   ├── useReports.ts   # 報表產生（日/週/月、CSV匯出）
│   │   ├── useVibration.ts # 觸覺回饋（Vibration API）
│   │   └── usePrinter.ts   # 列印功能（瀏覽器列印 + 藍牙列印機預留）
│   │
│   ├── types/              # TypeScript 型別定義
│   │   ├── menu.ts         # MenuItem, CategoryName
│   │   ├── cart.ts         # CartItem
│   │   ├── discount.ts     # DiscountRule, AppliedDiscount
│   │   ├── order.ts        # Order
│   │   ├── business.ts     # DailyStats, WeeklyStats, MonthlyStats
│   │   └── index.ts        # 統一匯出
│   │
│   ├── utils/              # 工具函數
│   │   ├── constants.ts    # 常數定義（TOUCH_TAP_THRESHOLD, SCROLL_THRESHOLD等）
│   │   ├── formatters.ts   # 格式化函數（formatCurrency, formatDate）
│   │   ├── validators.ts   # 驗證函數
│   │   └── calculations.ts # 計算函數
│   │
│   ├── views/
│   │   └── MainView.vue    # 主頁面（菜單+購物車佈局）
│   │
│   ├── App.vue
│   └── main.ts
│
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

### 核心 Pinia Stores 設計

#### 1. useCartStore（購物車狀態）

**State**：
- `items: CartItem[]` - 購物車品項列表
- `currentCategory: string` - 目前選中分類
- `orderCount: number` - 訂單計數器

**Getters**：
- `subtotal` - 購物車原價小計
- `totalQuantity` - 購物車總數量
- `totalItemDiscount` - 品項折扣總計
- `subtotalAfterItemDiscount` - 品項折扣後小計
- `isEmpty` - 購物車是否為空

**Actions**：
- `addItem(item, spec, quantity, discount)` - 新增品項（檢查相同規格合併）
- `updateQuantity(index, delta)` - 更新數量
- `removeItem(index)` - 移除品項
- `updateItem(index, spec, quantity, discount)` - 編輯品項規格
- `clearCart()` - 清空購物車
- `setCategory(category)` - 設定目前分類
- `incrementOrderCount()` - 訂單計數 +1
- `resetOrderCount()` - 重置訂單計數（新的一天）

**持久化**：
- 持久化 `items` 和 `orderCount` 到 localStorage（pinia-plugin-persistedstate）

---

#### 2. useSpecStore（規格選擇狀態）

**State**：
- `currentItem: MenuItem | null` - 目前選擇的品項
- `qty: number` - 數量
- `spicy: string` - 辣度（不辣、微辣、中辣、大辣）
- `pepper: string` - 胡椒選項（正常/多/少/去）
- `sauce: string` - 醬料選項（正常/多/少/去）
- `custom: string` - 自訂備註
- `drinkTemp: string` - 飲料溫度（冰/熱）
- `iceLevel: string` - 冰塊級別（正常冰/少冰/去冰）
- `sugarLevel: string` - 甜度級別（全糖/少糖/半糖/微糖/無糖）
- `itemDiscount: number` - 品項折扣金額
- `editingIndex: number` - 編輯模式索引（-1 = 新增模式）

**Actions**：
- `reset(item)` - 重置規格（新增模式，根據分類預設值）
- `loadFromCart(item, index)` - 載入既有品項（編輯模式）
- `setSpicy/Pepper/Sauce/Custom()` - 設定各規格選項
- `setDrinkTemp/IceLevel/SugarLevel()` - 設定飲料規格
- `updateQty(delta)` - 調整數量
- `setItemDiscount(value)` - 設定品項折扣
- `clearItemDiscount()` - 清除品項折扣

---

#### 3. useDiscountStore（折扣狀態）

**State**：
- `rules: DiscountRule[]` - 自動折扣規則列表（預設1條：烤香菇買3折$5）
- `manualDiscount: number` - 手動折扣金額
- `discountReason: string` - 折扣原因
- `editingId: number | null` - 編輯中的規則 ID

**Getters**：
- `autoDiscount: { totalDiscount, appliedDiscounts }` - 計算自動折扣
  - 支援3種規則類型：
    1. **單一品項**：指定商品達到數量後折扣
    2. **分類折扣**：同分類商品總數達到數量後折扣
    3. **總數量折扣**：購物車總數達到數量後折扣
  - 回傳折扣總額和觸發的規則明細
- `totalDiscount` - 總折扣（自動折扣 + 手動折扣）

**Actions**：
- `addRule(rule)` - 新增折扣規則
- `updateRule(id, updates)` - 更新折扣規則
- `removeRule(id)` - 刪除折扣規則
- `setManualDiscount(amount, reason)` - 設定手動折扣
- `clearManualDiscount()` - 清除手動折扣

**持久化**：
- 持久化 `rules` 到 localStorage

---

#### 4. useBusinessStore（營業統計狀態）

**State**：
- `businessDate: string` - 營業日期（YYYY-MM-DD）
- `dailyStats: DailyStats` - 日統計資料
  - `totalRevenue` - 原價營業額
  - `totalDiscount` - 總折扣金額
  - `orderCount` - 訂單數
  - `orders: Order[]` - 完整訂單列表
  - `hourlyData` - 時段統計（17:00-23:00）
  - `itemSales` - 商品銷售統計
  - `categorySales` - 分類銷售統計
- `weeklyStats: WeeklyStats` - 週統計資料
- `monthlyStats: MonthlyStats` - 月統計資料

**Getters**：
- `avgOrderAmount` - 平均客單價
- `todayProfit` - 今日利潤（原價 - 折扣）

**Actions**：
- `addOrder(order)` - 新增訂單到統計（更新所有相關統計資料）
- `loadFromStorage(date)` - 從 localStorage 載入資料
- `saveToStorage()` - 儲存資料到 localStorage（key: `businessData_${date}`）
- `resetDailyStats(date)` - 重置日統計
- `setBusinessDate(date)` - 設定營業日期
- `generateWeeklyReport(startDate, endDate)` - 產生週報表
- `generateMonthlyReport(year, month)` - 產生月報表
- `clearAllData()` - 清除所有資料（系統重置）

---

#### 5. useUIStore（UI狀態）

**State**：6個模態視窗顯示狀態
- `showSpecModal` - 規格選擇彈窗
- `showCheckoutModal` - 結帳彈窗
- `showReportsModal` - 報表彈窗
- `showSettingsModal` - 設定彈窗
- `showOrderListModal` - 訂單明細彈窗
- `showDiscountRulesModal` - 折扣管理彈窗

**Actions**：
- `openXXXModal()` / `closeXXXModal()` - 開啟/關閉各模態視窗
- `closeAllModals()` - 關閉所有模態視窗

---

#### 6. useConfigStore（設定狀態）

**State**：
- `menuItems: MenuItem[]` - 菜單品項列表（14個品項）
- `categoryNames: CategoryName` - 分類名稱對映
- `discountTypes` - 折扣類型定義

**Actions**：
- `getMenuItemById(id)` - 根據 ID 取得菜單品項
- `getMenuItemsByCategory(category)` - 根據分類取得品項

**持久化**：
- 持久化 `menuItems` 到 localStorage（未來支援動態編輯菜單）

---

### 核心 Composables 設計

#### 1. useTouch.ts（觸控優化）

**功能**：封裝觸控事件處理邏輯（消除 300ms 延遲）

**API**：
```typescript
useTouch(
  elementRef: Ref<HTMLElement | null>,
  onTap: () => void,
  options?: {
    threshold?: number      // 判斷為滾動的移動距離（預設 10px）
    tapTimeout?: number     // 觸控時間閾值（預設 800ms）
    vibrate?: boolean       // 是否啟用震動回饋（預設 true）
  }
)
```

**原理**：
- 監聽 touchstart/touchmove/touchend 事件
- 判斷條件：觸控時間 < 800ms 且移動距離 < 10px → 視為點擊
- 新增 `.pressed` 類實現視覺回饋
- 呼叫 `navigator.vibrate(10)` 實現觸覺回饋

---

#### 2. useDiscount.ts（折扣計算）

**功能**：封裝折扣計算邏輯（複用 useDiscountStore 的 getters）

**API**：
```typescript
const {
  autoDiscount,          // 自動折扣（基於規則）
  itemDiscount,          // 品項折扣總計
  manualDiscount,        // 手動折扣
  totalDiscount,         // 總折扣（三者相加）
  finalTotal             // 應收總計（小計 - 所有折扣）
} = useDiscount()
```

---

#### 3. useOrderNumber.ts（訂單編號產生）

**功能**：產生和解析訂單編號

**API**：
```typescript
const { generateOrderNumber, parseOrderNumber } = useOrderNumber()

// 產生：generateOrderNumber('2026-02-13', 1) → '#20260213001'
// 解析：parseOrderNumber('#20260213001') → { date: '2026-02-13', count: 1 }
```

---

#### 4. useStorage.ts（localStorage 封裝）

**功能**：封裝 localStorage 操作（補充 Pinia persist）

**API**：
```typescript
const {
  saveDailyStats,        // 儲存營業資料
  loadDailyStats,        // 載入營業資料
  deleteDailyStats,      // 刪除營業資料
  clearAllStats,         // 清除所有資料
  getAllBusinessDates    // 取得所有營業日期列表
} = useStorage()
```

---

#### 5. useReports.ts（報表產生）

**功能**：產生日/週/月報表、CSV 匯出

**API**：
```typescript
const {
  getDailyReport,        // 日報表
  getWeeklyReport,       // 週報表
  getMonthlyReport,      // 月報表
  exportToCSV            // 匯出 CSV（支援日期範圍）
} = useReports()
```

---

#### 6. useVibration.ts（觸覺回饋）

**功能**：封裝 Vibration API

**API**：
```typescript
const { vibrate } = useVibration()
vibrate(10)  // 震動 10ms
```

---

#### 7. usePrinter.ts（列印功能）

**功能**：收據列印（階段 1：瀏覽器列印，階段 2：藍牙列印機）

**API**：
```typescript
const {
  status,              // 列印狀態
  errorMessage,        // 錯誤訊息
  printQueue,          // 待列印佇列
  printReceipt,        // 列印收據
  printQueueOrders,    // 批次重印佇列
  clearError           // 清除錯誤
} = usePrinter()
```

**階段規劃**：
- Phase 1（Week 6）：瀏覽器列印
- Phase 2（未來）：藍牙列印機整合

---

### TypeScript 型別定義

#### types/cart.ts

```typescript
export interface CartItem {
  id: number
  name: string
  category: string
  price: number
  quantity: number
  custom: string        // 規格標籤字串（例如：「微辣、蔥多、蒜多」）
  discount: number      // 品項折扣金額
  // 原始規格資料
  spicy?: string
  pepper?: string
  sauce?: string
  drinkTemp?: string
  iceLevel?: string
  sugarLevel?: string
}
```

#### types/discount.ts

```typescript
export interface DiscountRule {
  id: number
  type: 'item' | 'category' | 'total'
  itemId?: number
  itemName?: string
  categoryId?: string
  categoryName?: string
  quantity: number
  discountAmount: number
}

export interface AppliedDiscount {
  ruleId: number
  description: string    // 例如：「烤香菇 買3折$5 (x2)」
  amount: number
}
```

#### types/order.ts

```typescript
export interface Order {
  id: string
  orderNumber: string              // 格式：#YYYYMMDD###
  items: CartItem[]
  subtotal: number                 // 原價小計
  totalItemDiscount: number        // 品項折扣總計
  discount: number                 // 自動折扣金額
  manualDiscount: number           // 手動折扣金額
  total: number                    // 應收總計
  paymentMethod: 'cash' | 'card' | 'linepay' | 'other'
  receivedAmount: number
  changeAmount: number
  orderStatus: 'completed' | 'cancelled'
  createdAt: string
  completedAt: string
}
```

#### types/business.ts

```typescript
export interface DailyStats {
  date: string
  totalRevenue: number             // 原價營業額
  totalDiscount: number            // 總折扣金額
  orderCount: number
  orders: Order[]
  hourlyData: Record<string, number>
  itemSales: Record<number, {
    name: string
    quantity: number
    revenue: number
    discount: number
  }>
  categorySales: Record<string, number>
}

export interface WeeklyStats {
  dailyData: DailyStats[]
  totalRevenue: number
  totalOrders: number
  prevWeekRevenue: number
  prevWeekOrders: number
}

export interface MonthlyStats {
  dailyData: DailyStats[]
  totalRevenue: number
  totalOrders: number
}
```

---

## 📅 分階段實施計畫

### 第一階段：基礎建設（Week 1-2）

#### Week 1：專案初始化

**任務清單**：

- [ ] **初始化 Vue 3 + Vite 專案**
  ```bash
  cd /Users/laikaiyue/Documents/Project/hangrou/pos
  npm create vite@latest . -- --template vue-ts
  npm install
  ```

- [ ] **安裝核心依賴**
  ```bash
  npm install pinia pinia-plugin-persistedstate
  npm install vant@4
  npm install @vueuse/core dayjs
  npm install -D @types/node
  ```

- [ ] **設定 Vite** (`vite.config.ts`)
  - 別名設定：`@/` 指向 `src/`
  - 埠設定：`server: { port: 5173 }`
  - 建置優化：`build: { chunkSizeWarningLimit: 1000 }`

- [ ] **設定 TypeScript** (`tsconfig.json`)
  - 啟用嚴格模式：`"strict": true`
  - 設定路徑別名：`"paths": { "@/*": ["./src/*"] }`

- [ ] **建立完整目錄結構**
  - `src/components/` 及子目錄（menu/cart/modals/spec/checkout/reports/common）
  - `src/stores/`
  - `src/composables/`
  - `src/types/`
  - `src/utils/`
  - `src/views/`

- [ ] **設定 Pinia** (`src/main.ts`)
  ```typescript
  import { createApp } from 'vue'
  import { createPinia } from 'pinia'
  import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
  import App from './App.vue'

  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)

  createApp(App).use(pinia).mount('#app')
  ```

- [ ] **設定全域樣式** (`src/assets/styles/`)
  - `variables.css` - CSS 變數（配色、字型）
  - `reset.css` - 重置樣式
  - `common.css` - 公共樣式（觸控優化、模態視窗佈局）

**驗收標準**：
- ✅ `npm run dev` 成功啟動，瀏覽器顯示 Vue 3 歡迎頁面
- ✅ TypeScript 編譯無錯誤
- ✅ Pinia 正確初始化（主控台無錯誤）

---

#### Week 2：型別定義和 Stores 建立

**任務清單**：

- [ ] **定義 TypeScript 型別**（`src/types/`）
  - `menu.ts` - MenuItem, CategoryName, DiscountType
  - `cart.ts` - CartItem
  - `discount.ts` - DiscountRule, AppliedDiscount
  - `order.ts` - Order
  - `business.ts` - DailyStats, WeeklyStats, MonthlyStats
  - `index.ts` - 統一匯出

- [ ] **建立 Pinia Stores**（`src/stores/`）
  - `config.ts` - 菜單設定（14個品項、分類名稱、折扣類型）
  - `cart.ts` - 購物車狀態（完整實作，參考計畫文件中的程式碼）
  - `spec.ts` - 規格選擇狀態
  - `discount.ts` - 折扣狀態（含 autoDiscount computed）
  - `business.ts` - 營業統計狀態（含 addOrder action）
  - `ui.ts` - UI 狀態（6個模態視窗）

- [ ] **編寫工具函數**（`src/utils/`）
  - `constants.ts` - 常數定義（TOUCH_TAP_THRESHOLD=800, SCROLL_THRESHOLD=10, VIBRATION_DURATION=10）
  - `formatters.ts` - formatCurrency, formatDate
  - `validators.ts` - 驗證函數（輸入驗證）
  - `calculations.ts` - 計算函數

- [ ] **編寫 Composables**（`src/composables/`）
  - `useTouch.ts` - 觸控事件處理（完整實作）
  - `useDiscount.ts` - 折扣計算（複用 store getters）
  - `useOrderNumber.ts` - 訂單編號產生
  - `useStorage.ts` - localStorage 封裝
  - `useReports.ts` - 報表產生邏輯
  - `useVibration.ts` - 觸覺回饋
  - `usePrinter.ts` - 列印介面預留

**驗收標準**：
- ✅ 所有 TypeScript 型別定義完成，無編譯錯誤
- ✅ 6個 Pinia Stores 正確初始化，可在 Vue DevTools 中查看
- ✅ Composables 可正常匯入並測試（編寫簡單測試案例）
- ✅ 持久化外掛正常運作（localStorage 中可見 `hangrou-pos-cart` 等 key）

---

### 第二階段：核心功能（Week 3-5）

#### Week 3：菜單和購物車

**任務清單**：

- [ ] **建立主頁面佈局**（`src/views/MainView.vue`）
  - 固定頂部導航（品牌名稱、營業日期、設定/報表按鈕）
  - 分類標籤列（全部、牛肉、豬肉、雞肉、蔬菜、串燒、飲品）
  - 主要內容區域：菜單網格（左側佔 70%）+ 購物車側邊欄（右側佔 30%）

- [ ] **實作菜單組件**（`src/components/menu/`）
  - `CategoryTabs.vue` - 分類標籤列
    - Props: `currentCategory: string`
    - Emits: `category-change(category: string)`
    - 使用 useConfigStore 取得分類列表
    - 整合 useTouch 優化觸控

  - `MenuGrid.vue` - 菜單網格容器
    - Props: `category: string`
    - Emits: `item-click(item: MenuItem)`
    - 使用 computed 過濾品項（category === 'all' ? 所有品項 : 過濾）
    - Grid 佈局：`grid-template-columns: repeat(auto-fill, minmax(180px, 1fr))`

  - `MenuItem.vue` - 單個菜單項卡片
    - Props: `item: MenuItem`
    - Emits: `click`
    - 顯示：圖示、名稱、描述、價格
    - 整合 useTouch（touchstart 事件）

- [ ] **實作購物車組件**（`src/components/cart/`）
  - `CartSidebar.vue` - 購物車側邊欄容器
    - 顯示購物車品項列表（使用 CartItem 組件）
    - 顯示自動折扣明細（如果有）
    - 使用 CartFooter 組件顯示摘要和按鈕

  - `CartItem.vue` - 單個購物車項
    - Props: `item: CartItem`, `index: number`
    - 顯示：名稱、規格標籤、數量、單價、小計、品項折扣
    - 數量增減按鈕（整合 useTouch）
    - 刪除按鈕（整合 useTouch）
    - 編輯規格按鈕（開啟 SpecModal，進入編輯模式）

  - `CartFooter.vue` - 購物車底部（摘要+按鈕）
    - 顯示：總件數、總金額（含折扣後）
    - 按鈕：「結帳」（綠色大按鈕）、「清空」（小按鈕）
    - Emits: `checkout`, `clear`

  - `EmptyCart.vue` - 空購物車狀態
    - 顯示：🛒 圖示 + 「購物車是空的」提示

- [ ] **功能整合測試**
  - 點選菜單項 → 開啟規格選擇彈窗（目前暫時只顯示提示，Week 4 實作）
  - 分類切換 → 菜單網格過濾正確
  - 觸控響應 → 菜單項、購物車按鈕無延遲（< 200ms）

**驗收標準**：
- ✅ 菜單網格正確顯示 14 個品項，分類過濾正常
- ✅ 點選菜單項觸發事件（主控台 log 驗證）
- ✅ 購物車顯示正常（暫時手動新增測試資料）
- ✅ 觸控響應流暢，無 300ms 延遲

---

#### Week 4：規格選擇

**子任務清單**：

- [ ] **實作規格選擇彈窗**（`src/components/modals/SpecModal.vue`）
  - 使用 BaseModal 組件（或直接實作 fixed + backdrop）
  - Header：顯示品項名稱、價格
  - Body：根據品項分類顯示不同選項
    - 燒烤類：SpicyButtons + SeasoningButtons + 自訂備註
    - 飲料類：DrinkOptions + 自訂備註
    - 通用：ItemDiscountInput + QuantityControl
  - Footer：「取消」按鈕 + 「加入購物車」/「更新」按鈕（根據編輯模式）
  - 讀取 useSpecStore 狀態
  - 點選「確認」→ 呼叫 cartStore.addItem 或 cartStore.updateItem

- [ ] **實作規格子組件**（`src/components/spec/`）
  - `SpicyButtons.vue` - 辣度選擇
    - 4個按鈕：不辣、微辣、中辣、大辣
    - 目前選中狀態高亮（.active 類）
    - 整合 useTouch（每個按鈕）
    - 點選 → `specStore.setSpicy(value)`

  - `SeasoningButtons.vue` - 調味按鈕（蔥蒜醬）
    - 3組按鈕，每組4個選項：
      - 蔥：正常、蔥多、蔥少、去蔥
      - 蒜：正常、蒜多、蒜少、去蒜
      - 醬：正常、醬多、醬少、去醬
    - 目前選中狀態高亮
    - 整合 useTouch
    - 點選 → `specStore.setPepper/Sauce(value)`

  - `DrinkOptions.vue` - 飲料規格
    - 溫度選擇：冰/熱（2個按鈕）
    - 冰塊選擇：正常冰/少冰/去冰（僅當溫度=冰時顯示）
    - 甜度選擇：全糖/少糖/半糖/微糖/無糖（5個按鈕，啤酒除外）
    - 整合 useTouch
    - 點選 → `specStore.setDrinkTemp/IceLevel/SugarLevel(value)`

  - `ItemDiscountInput.vue` - 品項折扣輸入
    - 快速折扣按鈕：-$10、-$20、-$50（累加模式）
    - 自訂金額輸入框（type="number"）
    - 清除折扣按鈕
    - 顯示目前折扣金額
    - 整合 useTouch
    - 操作 → `specStore.setItemDiscount(value)`

  - `QuantityControl.vue` - 數量調整
    - 「-」按鈕、數量顯示、「+」按鈕
    - 整合 useTouch
    - 操作 → `specStore.updateQty(delta)`

- [ ] **實作規格預設邏輯**
  - 點選菜單項 → 呼叫 `specStore.reset(item)` + `uiStore.openSpecModal()`
  - `reset` 函數根據品項分類設定預設值：
    - 燒烤類：辣度=「不辣」，其他為空
    - 飲料類：溫度=「冰」，冰塊=「正常冰」，甜度=「全糖」（啤酒除外）

- [ ] **實作編輯模式**
  - 購物車中點選「編輯」按鈕 → 呼叫 `specStore.loadFromCart(item, index)` + `uiStore.openSpecModal()`
  - `loadFromCart` 函數載入既有規格資料
  - 「加入購物車」按鈕改為「更新」
  - 點選「更新」→ 呼叫 `cartStore.updateItem(index, spec, qty, discount)`

- [ ] **功能整合測試**
  - 點選菜單項 → 規格選擇彈窗正確顯示
  - 燒烤類：選擇辣度、蔥蒜醬，確認後新增到購物車
  - 飲料類：選擇溫度（冰/熱），冰塊選項聯動顯示，選擇甜度，確認後新增到購物車
  - 品項折扣：設定折扣金額，購物車顯示折扣標籤
  - 編輯模式：購物車中點選編輯，修改規格，點選更新，購物車中品項正確更新
  - 觸控優化：所有按鈕響應即時，無延遲

**驗收標準**：
- ✅ 規格選擇彈窗正確顯示（燒烤類、飲料類）
- ✅ 規格選擇正常運作（辣度、蔥蒜醬、飲料規格、品項折扣）
- ✅ 確認後品項正確新增到購物車（含規格標籤）
- ✅ 編輯模式正常運作（載入既有規格、更新購物車）
- ✅ 觸控響應流暢（所有按鈕 < 200ms）

---

#### Week 5：結帳和付款

**任務清單**：

- [ ] **實作結帳彈窗**（`src/components/modals/CheckoutModal.vue`）
  - Header：「結帳」標題
  - Body：
    - OrderSummary 組件（訂單摘要）
    - DiscountSection 組件（折扣區塊）
    - 應收總計顯示（大字型、醒目）
    - PaymentInput 組件（付款金額輸入）
    - ChangeDisplay 組件（找零顯示）
  - Footer：「取消」按鈕 + 「完成付款」按鈕（disabled 屬性：實收 < 應收）
  - 點選「完成付款」→ 呼叫 completePayment 函數

- [ ] **實作結帳子組件**（`src/components/checkout/`）
  - `OrderSummary.vue` - 訂單摘要
    - 顯示購物車品項列表（品項名稱、規格、數量、單價、小計）
    - 顯示品項折扣（如果有）
    - 顯示原價小計

  - `DiscountSection.vue` - 折扣區塊
    - Props: `subtotal`, `itemDiscount`, `autoDiscount`, `manualDiscount`
    - 分層顯示：
      1. 小計（品項折扣後的金額）
      2. 品項折扣（如果有）
      3. 自動折扣（如果有，顯示規則明細）
      4. 手動折扣（顯示快速折扣按鈕：-$10、-$20、-$50、自訂輸入）
    - 整合 useTouch（快速折扣按鈕）
    - 點選 → `discountStore.setManualDiscount(amount)`

  - `PaymentInput.vue` - 付款金額輸入
    - Props: `total: number`
    - v-model: `receivedAmount: number`
    - 輸入框（type="number"，僅允許數字）
    - QuickAmountButtons 組件（快速金額按鈕）
    - 「收全額」按鈕（一鍵填入 total）
    - 「歸零」按鈕（清空輸入）

  - `QuickAmountButtons.vue` - 快速金額按鈕
    - Props: `modelValue: number`, `total: number`
    - Emits: `update:modelValue`
    - 3個按鈕：+$100、+$500、+$1000（累加模式）
    - 整合 useTouch

  - `ChangeDisplay.vue` - 找零顯示
    - Props: `changeAmount: number`
    - 顯示：「找零：$XXX」（大字型、醒目）
    - 如果找零 < 0，顯示紅色警告「實收金額不足」

- [ ] **實作訂單產生邏輯**（CheckoutModal 中的 completePayment 函數）
  ```typescript
  async function handleComplete() {
    // 1. 驗證實收金額 >= 應收金額
    if (receivedAmount.value < finalTotal.value) {
      alert('實收金額不足')
      return
    }

    // 2. 建構訂單物件
    const order: Order = {
      id: `order_${Date.now()}`,
      orderNumber: generateOrderNumber(businessStore.businessDate, cartStore.orderCount),
      items: cartStore.items.map(item => ({ ...item })),
      subtotal: cartStore.subtotal,
      totalItemDiscount: cartStore.totalItemDiscount,
      discount: discountStore.autoDiscount.totalDiscount,
      manualDiscount: discountStore.manualDiscount,
      total: finalTotal.value,
      paymentMethod: 'cash',
      receivedAmount: receivedAmount.value,
      changeAmount: changeAmount.value,
      orderStatus: 'completed',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString()
    }

    // 3. 新增訂單到統計
    businessStore.addOrder(order)

    // 4. 增加訂單計數
    cartStore.incrementOrderCount()

    // 5. 清空購物車和折扣
    cartStore.clearCart()
    discountStore.clearManualDiscount()

    // 6. 關閉彈窗
    uiStore.closeCheckoutModal()

    // 7. 顯示成功提示
    alert(`訂單完成！\n訂單編號：${order.orderNumber}\n找零：$${changeAmount.value}`)
  }
  ```

- [ ] **功能整合測試**
  - 點選「結帳」按鈕 → 結帳彈窗正確顯示
  - 訂單摘要：品項、數量、價格、規格、折扣顯示正確
  - 折扣區塊：分層顯示正確（小計、品項折扣、自動折扣、手動折扣）
  - 付款金額輸入：快速金額按鈕累加正確
  - 「收全額」按鈕：一鍵填入應收總額
  - 找零計算：實收 - 應收，顯示正確
  - 完成付款：訂單儲存到 localStorage，購物車清空，訂單計數 +1
  - 訂單編號格式：`#YYYYMMDD###`（例如：#20260213001）

**驗收標準**：
- ✅ 結帳彈窗正確顯示（訂單摘要、折扣區塊、付款輸入）
- ✅ 折扣分層顯示正確（品項折扣、自動折扣、手動折扣）
- ✅ 付款金額驗證正常（實收 < 應收時按鈕 disabled）
- ✅ 找零計算正確
- ✅ 訂單儲存成功（localStorage 中可見 `businessData_YYYY-MM-DD` key）
- ✅ 訂單編號格式正確
- ✅ 完整流程測試通過（點餐 → 規格選擇 → 新增購物車 → 結帳 → 完成付款）

---

### 第三階段：進階功能（Week 6-8）

#### Week 6：列印功能（階段 1 - 瀏覽器列印）

**任務清單**：

- [ ] **建立列印架構**
  - PrinterStore（Pinia store）
  - types/printer.ts（型別定義）
  - services/PrintService.ts（列印服務）
  - 收據格式化邏輯
  - 中文對齊處理

- [ ] **實作瀏覽器列印**
  - 擴展 usePrinter.ts
  - 實作 printViaBrowser() 方法
  - 整合到 CheckoutModal.vue
  - 列印進度提示

- [ ] **設定頁面 UI**
  - SettingsModal.vue 新增列印設定標籤頁
  - 自動列印開關
  - 列印份數選擇器（1-5 份）
  - 紙張寬度選擇（58mm/80mm）
  - 測試列印按鈕

- [ ] **訂單明細重新列印**
  - OrderDetailItem.vue 新增重新列印按鈕
  - 實作手動重印功能
  - 新增列印圖示和互動

- [ ] **錯誤處理與列印佇列**
  - 實作列印錯誤處理
  - 實作列印佇列機制
  - 新增佇列提示 UI
  - 實作批次重印功能
  - 新增友善錯誤提示

**詳細設計**：參考 `pos/docs/plans/2026-02-15-printer-integration-design.md`

**驗收標準**：
- ✅ 結帳後可以自動列印（可設定開關）
- ✅ 可以手動重新列印任何訂單
- ✅ 列印份數可設定（1-5 份）
- ✅ 紙張寬度可切換（58mm/80mm）
- ✅ 列印失敗有友善提示
- ✅ 列印佇列機制運作正常
- ✅ 測試列印功能正常

---

#### Week 7：折扣系統

**任務清單**：

- [ ] **實作折扣規則管理彈窗**（`src/components/modals/DiscountRulesModal.vue`）
  - Header：「折扣規則管理」標題
  - Body：
    - 規則列表展示（使用表格或卡片）
    - 每條規則顯示：類型、條件、折扣金額、編輯/刪除按鈕
    - 「新增規則」按鈕（開啟新增表單）
  - 新增/編輯表單（可使用同一個 Modal 或分離）：
    - 折扣類型選擇（單選：單一品項、分類折扣、總數量）
    - 條件輸入（根據類型動態顯示）：
      - 單一品項：品項下拉選擇器 + 數量輸入
      - 分類折扣：分類下拉選擇器 + 數量輸入
      - 總數量：數量輸入
    - 折扣金額輸入
    - 即時預覽（顯示目前購物車如果套用此規則的效果）
    - 「儲存」按鈕 + 「取消」按鈕
  - 點選「儲存」→ `discountStore.addRule(rule)` or `discountStore.updateRule(id, updates)`
  - 點選「刪除」→ 確認對話框 → `discountStore.removeRule(id)`

- [ ] **實作 useDiscountStore 的 autoDiscount computed**（已在 Week 2 完成，Week 7 測試）
  - 遍歷 `rules` 陣列
  - 根據規則類型計算折扣：
    1. **單一品項**：查找 `cartStore.items` 中 `item.id === rule.itemId` 的品項，如果 `item.quantity >= rule.quantity`，計算 `times = Math.floor(quantity / rule.quantity)`，折扣 = `times * rule.discountAmount`
    2. **分類折扣**：查找 `cartStore.items` 中 `item.category === rule.categoryId` 的所有品項，計算總數量，如果 `總數量 >= rule.quantity`，計算 `times = Math.floor(總數量 / rule.quantity)`，折扣 = `times * rule.discountAmount`
    3. **總數量折扣**：使用 `cartStore.totalQuantity`，如果 `totalQuantity >= rule.quantity`，計算 `times = Math.floor(totalQuantity / rule.quantity)`，折扣 = `times * rule.discountAmount`
  - 回傳 `{ totalDiscount, appliedDiscounts }` 物件
  - `appliedDiscounts` 包含觸發的規則明細（用於顯示在購物車和報表中）

- [ ] **測試折扣系統**
  - 新增折扣規則（3種類型各測試一條）
  - 編輯折扣規則（修改數量/折扣金額）
  - 刪除折扣規則
  - 自動折扣計算：
    - 新增符合條件的品項到購物車
    - 購物車顯示自動折扣明細
    - 結帳時折扣正確套用
    - 多個規則同時觸發，折扣累加正確
  - 即時預覽功能正常

**驗收標準**：
- ✅ 折扣規則列表正確顯示
- ✅ 新增規則表單正常運作（3種類型）
- ✅ 編輯規則正常運作
- ✅ 刪除規則正常運作（含確認對話框）
- ✅ 自動折扣計算正確（3種類型、多規則累加）
- ✅ 購物車顯示自動折扣明細
- ✅ 結帳時折扣正確套用
- ✅ 規則持久化正常（localStorage）

---

#### Week 8：報表統計

**任務清單**：

- [ ] **實作報表彈窗**（`src/components/modals/ReportsModal.vue`）
  - Header：「銷售報表」標題 + 標籤切換（日報表、週報表、月報表）
  - Body：根據目前標籤顯示對應報表組件
    - DailyReport（日報表）
    - WeeklyReport（週報表）
    - MonthlyReport（月報表）
  - Footer：「匯出 CSV」按鈕（呼叫 `useReports().exportToCSV()`）

- [ ] **實作報表子組件**（`src/components/reports/`）
  - `DailyReport.vue` - 日報表
    - 日期選擇器（DateRangePicker 組件）
    - 快速切換按鈕：「今日」、「昨日」
    - 統計卡片：
      - 營業額（原價）
      - 總折扣金額
      - 今日利潤（原價 - 折扣）
      - 訂單數
      - 平均客單價
    - TopSellingItems 組件（熱銷商品 TOP 10）
    - DiscountBreakdown 組件（折扣明細統計）
    - OrderDetails 組件（訂單明細列表，可點選「>> 詳細資料」展開）
    - 讀取 `businessStore.dailyStats` 顯示

  - `WeeklyReport.vue` - 週報表
    - 週選擇器（DateRangePicker 組件）
    - 快速切換按鈕：「本週」、「上週」
    - 統計卡片：週總營業額、週訂單數
    - 折線圖：7天營業額趨勢（可使用 Chart.js 或純 CSS）
    - 讀取 `businessStore.weeklyStats` 顯示

  - `MonthlyReport.vue` - 月報表
    - 月份選擇器（DateRangePicker 組件）
    - 快速切換按鈕：「本月」、「上月」
    - 統計卡片：月總營業額、月訂單數
    - 柱狀圖：每日營業額（可使用 Chart.js 或純 CSS）
    - 讀取 `businessStore.monthlyStats` 顯示

  - `TopSellingItems.vue` - 熱銷商品 TOP 10
    - Props: `itemSales: Record<number, {...}>`
    - 排序：按數量降序 or 按營業額降序
    - 顯示：排名、品項名稱、銷售數量、營業額

  - `DiscountBreakdown.vue` - 折扣明細統計
    - Props: `appliedDiscounts: { ruleId, description, amount }[]`
    - 分組統計：每個折扣規則的使用次數和總折扣金額
    - 顯示：折扣規則描述、使用次數、總折扣金額

  - `OrderDetails.vue` - 訂單明細列表
    - Props: `orders: Order[]`
    - 顯示：訂單編號、時間、品項數、原價、折扣、總計
    - 支援折疊：預設收起，點選訂單標題展開/收起
    - 批次操作：「全部展開」和「全部收起」連結（搜尋框下方）
    - 遞減排序：最新訂單在最上方
    - 搜尋功能：輸入關鍵字過濾訂單（訂單編號、品項名稱）

  - `OrderDetailItem.vue` - 單個訂單明細（支援折疊）
    - Props: `order: Order`, `collapsed: boolean`
    - 顯示：
      - 訂單標題：訂單編號、時間、總計（含完整折扣標籤）
      - 折疊內容（點選展開）：
        - 品項明細列表（名稱、數量、單價、規格、品項折扣）
        - 小計（品項折扣後）
        - 折扣明細（自動折扣 + 手動折扣，不含品項折扣）
        - 總計
    - 箭頭切換：▶ → ▼（即時切換，無動畫）
    - 懸停效果：背景變色
    - 點選效果：壓下效果

  - `DateRangePicker.vue` - 日期範圍選擇器
    - Props: `type: 'daily' | 'weekly' | 'monthly'`
    - Emits: `date-change(startDate, endDate)`
    - 顯示：日期輸入框（HTML5 date input）
    - 快速切換按鈕（根據類型）：
      - daily: 今日、昨日
      - weekly: 本週、上週
      - monthly: 本月、上月

- [ ] **實作資料匯出功能**（`useReports` composable）
  - `exportToCSV(date)` 函數：
    - 讀取日期範圍選擇器的值
    - 如果是單日：讀取 `businessData_${date}`
    - 如果是日期範圍：合併多日資料
    - 建構 CSV 內容：
      - Header: `訂單編號,時間,品項,數量,單價,小計,折扣,總計`
      - Body: 遍歷 `orders` 陣列，每個訂單的每個品項一行
    - 產生智慧檔名：
      - 單日：`結帳明細_YYYYMMDD.csv`
      - 範圍：`結帳明細_YYYYMMDD-YYYYMMDD.csv`
    - 下載 CSV：使用 Blob + URL.createObjectURL
    ```typescript
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    link.click()
    ```

- [ ] **功能整合測試**
  - 點選「報表」按鈕 → 報表彈窗正確顯示
  - 日報表：
    - 顯示今日統計資料
    - 切換日期 → 資料更新
    - 熱銷商品 TOP 10 正確
    - 折扣明細統計正確
    - 訂單明細列表正確顯示
    - 訂單折疊功能正常（點選展開/收起）
    - 批次操作（全部展開/全部收起）正常
    - 搜尋功能正常
  - 週報表：
    - 顯示本週統計資料
    - 切換週次 → 資料更新
    - 趨勢圖正確顯示
  - 月報表：
    - 顯示本月統計資料
    - 切換月份 → 資料更新
    - 柱狀圖正確顯示
  - CSV 匯出：
    - 單日匯出正常（檔名、內容）
    - 日期範圍匯出正常（合併多日資料）
    - 檔案可用 Excel 開啟，中文顯示正常

**驗收標準**：
- ✅ 報表彈窗正確顯示（日/週/月標籤切換）
- ✅ 日報表資料正確（統計卡片、熱銷商品、折扣明細、訂單明細）
- ✅ 週報表資料正確（趨勢圖顯示）
- ✅ 月報表資料正確（柱狀圖顯示）
- ✅ 訂單明細折疊功能正常（預設收起、點選展開/收起、批次操作）
- ✅ 搜尋功能正常
- ✅ CSV 匯出功能正常（單日、日期範圍）
- ✅ 日期選擇器和快速切換按鈕正常運作

---

### 第四階段：優化整合（Week 9）

#### Week 9：測試和優化

**任務清單**：

- [ ] **功能完整性測試**
  - **點餐流程**：
    - [ ] 點選菜單項開啟規格選擇
    - [ ] 辣度選擇正常（不辣、微辣、中辣、大辣）
    - [ ] 蔥蒜醬選擇正常（正常/多/少/去）
    - [ ] 飲料規格選擇正常（溫度、冰塊、甜度聯動）
    - [ ] 品項折扣設定正常
    - [ ] 確認後新增到購物車
    - [ ] 購物車顯示正確（品項、數量、價格、規格標籤、折扣標籤）

  - **購物車管理**：
    - [ ] 數量增減正常
    - [ ] 刪除品項正常
    - [ ] 清空購物車正常（含確認對話框）
    - [ ] 編輯品項規格正常（進入編輯模式，修改後更新）

  - **折扣系統**：
    - [ ] 自動折扣計算正確（單一品項、分類、總數量）
    - [ ] 多個折扣規則同時套用
    - [ ] 手動折扣設定正常
    - [ ] 購物車顯示折扣明細
    - [ ] 結帳時折扣分層顯示正確

  - **結帳流程**：
    - [ ] 訂單摘要顯示正確
    - [ ] 折扣分層顯示正確（品項折扣、自動折扣、手動折扣）
    - [ ] 付款金額輸入驗證（僅數字）
    - [ ] 快速金額按鈕累加正確
    - [ ] 「收全額」功能正常
    - [ ] 找零計算正確
    - [ ] 完成付款後訂單儲存正確
    - [ ] 訂單編號格式正確（#YYYYMMDD###）
    - [ ] 購物車清空，訂單計數 +1

  - **報表統計**：
    - [ ] 日報表顯示正確（所有統計資料）
    - [ ] 週報表顯示正確（趨勢圖）
    - [ ] 月報表顯示正確（柱狀圖）
    - [ ] 熱銷商品 TOP 10 正確
    - [ ] 折扣明細統計正確
    - [ ] 訂單明細展示正確（折疊功能、批次操作、搜尋）
    - [ ] CSV 匯出正常（單日、日期範圍）

- [ ] **邊界條件測試**
  - [ ] 空購物車點選「結帳」→ 顯示提示「請先點選商品」
  - [ ] 付款金額不足（實收 < 應收）→ 按鈕 disabled + 紅色警告
  - [ ] 刪除購物車品項確認對話框
  - [ ] 清空購物車確認對話框
  - [ ] 刪除折扣規則確認對話框
  - [ ] 數量調整到 0 → 自動刪除品項
  - [ ] 負數輸入驗證（付款金額、折扣金額）
  - [ ] 超大數量輸入（9999+）→ 正常處理或限制
  - [ ] 無資料時報表顯示空狀態
  - [ ] localStorage 滿了或被停用 → 錯誤處理

- [ ] **資料持久化測試**
  - [ ] 重新整理頁面 → 購物車恢復（品項、數量、規格）
  - [ ] 重新整理頁面 → 訂單計數恢復
  - [ ] 訂單資料儲存到 localStorage（key: `businessData_YYYY-MM-DD`）
  - [ ] 折扣規則儲存到 localStorage（key: `hangrou-pos-discount`）
  - [ ] 跨日期後訂單計數重置（新的一天）
  - [ ] 歷史資料載入正常（切換日期、週次、月份）

- [ ] **效能優化**
  - **觸控響應優化**：
    - [ ] 菜單項點選響應 < 200ms
    - [ ] 規格按鈕點選響應 < 200ms
    - [ ] 數量增減按鈕無卡頓
    - [ ] 購物車操作無延遲

  - **渲染效能優化**：
    - [ ] 購物車更新流暢（> 60 FPS）
    - [ ] 報表載入速度快（< 1s）
    - [ ] 訂單明細展開/收起流暢（無動畫延遲）
    - [ ] 大資料渲染優化（如果訂單數 > 100，考慮虛擬捲動）

  - **組件懶載入**：
    - [ ] 報表組件懶載入（使用 `defineAsyncComponent`）
    - [ ] 模態視窗組件懶載入
    - [ ] 減少初始包體積

  - **Vite 建置優化**：
    - [ ] 程式碼分割（code splitting）
    - [ ] Tree shaking
    - [ ] 壓縮（minify）
    - [ ] 分析包體積（`npm run build -- --report`）

- [ ] **UI/UX 優化**
  - **視覺回饋**：
    - [ ] 所有按鈕有按下效果（.pressed 類，scale(0.95)）
    - [ ] 觸覺回饋正常（震動 10ms）
    - [ ] 載入狀態新增（LoadingSpinner 組件）
    - [ ] 錯誤提示優化（使用 Toast 替代 alert）

  - **觸控區域優化**：
    - [ ] 所有按鈕觸控區域 > 44x44 pt
    - [ ] 間距合理，避免誤觸

  - **樣式優化**：
    - [ ] CSS Variables 使用一致（配色、字型、間距）
    - [ ] 暗色模式（可選，如果需要）
    - [ ] 響應式設計（iPad 橫屏/豎屏）

  - **無障礙優化**（可選）：
    - [ ] 適當的 ARIA 標籤
    - [ ] 鍵盤導航支援（Tab / Enter）
    - [ ] 焦點管理（模態視窗開啟/關閉）

- [ ] **程式碼品質**
  - [ ] ESLint 檢查無錯誤
    ```bash
    npm run lint
    ```
  - [ ] TypeScript 型別完善（無 `any` 型別）
  - [ ] 程式碼註解完善（繁體中文註解）
  - [ ] 移除 console.log（或使用條件 console）
  - [ ] 移除無用的 import 和程式碼
  - [ ] 函數複雜度檢查（單函數 < 50 行，複雜邏輯拆分）

- [ ] **文件更新**
  - [ ] `README.md` 更新（專案介紹、技術堆疊、安裝、執行、建置）
  - [ ] `pos/docs/README.md` 更新（Vue 3 版本說明）
  - [ ] 開發文件更新（組件使用說明、Stores API、Composables API）
  - [ ] 部署指南更新（建置、靜態託管部署）

**驗收標準**：
- ✅ 所有功能測試通過（點餐、購物車、折扣、結帳、報表）
- ✅ 所有邊界條件測試通過
- ✅ 資料持久化正常
- ✅ 觸控響應流暢（< 200ms）
- ✅ 渲染效能良好（> 60 FPS）
- ✅ 包體積合理（< 500KB gzipped）
- ✅ ESLint 無錯誤
- ✅ TypeScript 型別完善
- ✅ 文件更新完成

---

## 📊 驗證與測試策略

### 單元測試（可選，建議 Week 10+）

使用 Vitest + Vue Test Utils 編寫單元測試：

- **Stores 測試**：
  - cartStore: `addItem`, `updateQuantity`, `removeItem` 等
  - discountStore: `autoDiscount` computed 邏輯
  - businessStore: `addOrder` 統計更新邏輯

- **Composables 測試**：
  - useDiscount: 折扣計算正確性
  - useOrderNumber: 訂單編號產生和解析
  - useReports: CSV 匯出內容正確性

- **工具函數測試**：
  - formatters: `formatCurrency`, `formatDate`
  - validators: 輸入驗證
  - calculations: 計算函數

### 整合測試（可選，建議 Week 10+）

使用 Cypress 或 Playwright 編寫端到端測試：

- **完整流程測試**：
  - 點餐 → 規格選擇 → 新增購物車 → 結帳 → 完成付款
  - 折扣系統：新增規則 → 自動套用 → 結帳驗證
  - 報表統計：產生測試資料 → 查看報表 → 匯出 CSV

### 效能測試

- **Lighthouse 稽核**：
  - Performance Score > 90
  - Best Practices Score > 90
  - Accessibility Score > 80

- **包體積分析**：
  ```bash
  npm run build
  # 查看 dist/ 目錄大小
  du -sh dist/
  ```

---

## 🔧 技術決策理由

### 為什麼選擇 Pinia？

1. **TypeScript 支援更好**：原生型別推斷，無需手動型別宣告
2. **更簡潔的 API**：不需要 mutations，actions 可直接修改 state
3. **模組化更自然**：每個 store 獨立定義，無需巢狀模組
4. **Composition API 友善**：setup store 語法與 Composition API 一致
5. **官方推薦**：Vue 3 官方文件推薦使用 Pinia

### 為什麼不使用 Vue Router？

1. **單頁面應用**：POS 系統是單頁面互動（菜單 + 購物車）
2. **模態視窗導航**：功能切換透過模態視窗實現
3. **減少複雜性**：避免引入不必要的路由狀態管理
4. **未來可擴展**：如需多頁面，可再新增 Vue Router

### 為什麼選擇 Vant 4？

1. **行動端優化**：專為行動端設計，觸控友善
2. **完整的組件庫**：彈窗、輸入框、日期選擇器等
3. **輕量級**：按需引入，打包體積小
4. **中文文件**：學習成本低
5. **維護活躍**：社群活躍，持續更新

**備選方案**：如不使用 Vant，可完全自訂組件（原型樣式已很完善）

### 為什麼先用 localStorage 而不是 IndexedDB？

1. **漸進式遷移**：先保持與原型一致，確保功能正常
2. **簡化第一階段**：localStorage API 更簡單
3. **未來擴展**：完成 Vue 3 遷移後再遷移到 IndexedDB
4. **資料量可控**：當前資料量不大，localStorage 效能足夠

**遷移計畫**：第五階段（未來）遷移到 IndexedDB + Dexie.js

### 為什麼要提取 Composables？

1. **邏輯複用**：觸控優化、折扣計算等可在多組件複用
2. **測試友善**：獨立 composables 更易測試
3. **程式碼組織**：複雜邏輯從組件分離，組件更專注 UI
4. **符合最佳實踐**：Vue 3 Composition API 推薦模式

---

## 🎯 遷移完成後的效益

### 技術提升

- ✅ **型別安全**：TypeScript 完整型別定義，減少執行時錯誤
- ✅ **可維護性**：模組化組件，單一職責，易於維護
- ✅ **程式碼複用**：Composables 提取複用邏輯
- ✅ **開發體驗**：響應式宣告式渲染，開發效率提升
- ✅ **效能優化**：虛擬 DOM、觸控優化、渲染優化

### 業務保障

- ✅ **功能對等**：100% 功能遷移，無遺漏
- ✅ **資料相容**：localStorage 格式一致，平滑過渡
- ✅ **使用者體驗**：觸控響應更快，操作更流暢
- ✅ **穩定性**：型別安全、錯誤處理、測試覆蓋

### 未來擴展

- ✅ **IndexedDB**：預留介面，未來遷移到 IndexedDB
- ✅ **列印機整合**：usePrinter composable 預留 ESC/POS 介面
- ✅ **Capacitor 打包**：可打包為 iOS App
- ✅ **PWA**：可轉換為 PWA，支援離線使用
- ✅ **多裝置同步**：未來可接入後端 API，實現多裝置同步

---

## 📝 關鍵檔案清單

### 優先級 A（核心功能，Week 1-5）

1. **src/stores/cart.ts** - 購物車狀態（核心邏輯）
2. **src/stores/spec.ts** - 規格選擇狀態
3. **src/stores/discount.ts** - 折扣計算
4. **src/stores/business.ts** - 營業統計（訂單儲存）
5. **src/composables/useTouch.ts** - 觸控優化（效能關鍵）
6. **src/components/menu/MenuGrid.vue** - 菜單展示
7. **src/components/cart/CartSidebar.vue** - 購物車展示
8. **src/components/modals/SpecModal.vue** - 規格選擇彈窗
9. **src/components/modals/CheckoutModal.vue** - 結帳彈窗
10. **src/types/index.ts** - 型別定義（所有介面）

### 優先級 B（重要功能，Week 6-8）

1. **src/composables/useDiscount.ts** - 折扣計算
2. **src/composables/useOrderNumber.ts** - 訂單編號產生
3. **src/composables/useReports.ts** - 報表產生
4. **src/components/spec/*.vue** - 規格選擇子組件
5. **src/components/checkout/*.vue** - 結帳子組件
6. **src/components/modals/ReportsModal.vue** - 報表彈窗
7. **src/components/reports/*.vue** - 報表子組件

### 優先級 C（優化功能，Week 9）

1. **src/composables/useVibration.ts** - 觸覺回饋
2. **src/composables/usePrinter.ts** - 列印介面預留
3. **src/components/modals/DiscountRulesModal.vue** - 折扣管理
4. **src/components/common/*.vue** - 公共組件

---

## ⚠️ 風險與應對

### 風險 1：觸控響應效能不達標

**應對**：
- 優先實作 useTouch composable
- Week 3 早期測試觸控響應
- 如果效能不佳，考慮使用第三方函式庫（如 @vueuse/gesture）

### 風險 2：折扣計算邏輯複雜，易出錯

**應對**：
- Week 2 完成 useDiscountStore 後立即編寫單元測試
- Week 7 進行完整的折扣系統測試（所有規則類型、多規則組合）
- 參考原型 prototype.html (2949-3011行) 的 calculateDiscounts 函數

### 風險 3：資料持久化遷移可能導致資料遺失

**應對**：
- 保持 localStorage key 和資料格式與原型一致
- Week 5 完成結帳功能後立即測試資料儲存和載入
- 提供資料匯出功能（CSV），作為備份

### 風險 4：時程延誤

**應對**：
- 每週 Friday 進行進度檢查
- 如果 Week 3-5 延誤，Week 6-8 可並行開發（折扣系統 + 報表統計）
- 優先保證核心功能（點餐、結帳）完成，報表統計可延後

---

## 🎉 總結

本計畫將 6842 行單檔案原型重構為現代化 Vue 3 + TypeScript + Pinia 專案，預計 8-9 週完成。

**核心優勢**：
- ✅ 100% 功能對等（所有業務邏輯完整遷移）
- ✅ 程式碼品質提升（模組化、型別安全、可測試）
- ✅ 效能優化（觸控響應 < 200ms、渲染流暢）
- ✅ 可維護性提升（30+ 組件、6 個 stores、7 個 composables）
- ✅ 未來擴展性（IndexedDB、列印機、Capacitor、PWA）

**關鍵里程碑**：
- Week 2：基礎建設完成（Stores、Types、Composables）
- Week 5：核心功能完成（點餐、規格選擇、結帳）
- Week 6：列印功能完成（階段 1 - 瀏覽器列印）
- Week 8：進階功能完成（折扣系統、報表統計）
- Week 9：測試優化完成（功能測試、效能優化、文件更新）

**下一步行動**：
1. 執行 Week 1 任務清單（專案初始化）
2. 設定開發環境（VS Code + Volar + TypeScript）
3. 開始編寫第一個 Store（useConfigStore 或 useCartStore）

---

**計畫版本**：v1.0
**建立日期**：2026-02-13
**維護者**：Claude Code Assistant
