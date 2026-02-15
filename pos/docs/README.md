# POS 系統文件導覽

> **夯肉 HANGROU iPad POS 點餐系統** - 技術文件總覽
>
> **最後更新**：2026-02-15
> **專案狀態**：Week 5 結帳完成，Week 6 列印功能設計中

---

## 📚 文件地圖

```
pos/docs/
├── README.md                   # 本文件 - 文件導覽
├── spec.md                     # ⭐ 規格文檔（核心 - 功能需求與技術設計）
├── task.md                     # ⭐ 任務文檔（核心 - 開發計劃與進度）
├── REFACTORING-SUMMARY.md      # 🔧 狀態管理重構總結（技術深入）
├── VUE3-MIGRATION-GUIDE.md     # 🚀 Vue 3 遷移指南（技術深入）
├── VUE3-QUICKSTART.md          # ⚡ Vue 3 快速開始（參考）
├── DOCS-STRUCTURE.md           # 📊 文件結構說明
└── plans/                      # 📋 實施計劃目錄
    ├── 2026-02-13-vue3-migration-plan.md        # Vue 3 遷移總規劃（8週）
    └── 2026-02-15-printer-integration-design.md # Week 6 列印功能設計
```

---

## 🎯 快速導航

### ⭐ 核心文檔（必讀）

#### 想了解功能需求與設計？
👉 **[spec.md](./spec.md)** - 規格文檔
- 專案概述與目標
- 核心功能需求（點餐、結帳、出單、統計）
- 技術架構（Vue 3、TypeScript、Pinia）
- 當前架構設計（appState、StateManager、Utils）
- 資料結構設計（IndexedDB）
- UI/UX 設計規範與佈局
- 列印機整合規範
- 硬體需求

#### 想了解開發計劃與進度？
👉 **[task.md](./task.md)** - 任務文檔
- Phase 1-4 開發計劃（具體週數與任務清單）
- Vue 3 轉換步驟
- 高優先級待辦事項（列印機整合等）
- 已完成功能列表
- 成功指標與下一步行動

### 🔧 技術深入（參考）

#### 想深入了解狀態管理重構？
👉 **[REFACTORING-SUMMARY.md](./REFACTORING-SUMMARY.md)**
- 為什麼需要重構
- appState 狀態管理架構詳解
- StateManager API 使用指南
- Utils 工具函數詳細說明
- 向後兼容層實作原理
- 已知限制與待辦事項
- 速查表（appState、StateManager、Utils）

#### 想了解 Vue 3 代碼轉換？
👉 **[VUE3-MIGRATION-GUIDE.md](./VUE3-MIGRATION-GUIDE.md)**
- Vue 3 轉換完整步驟
- 原型程式碼 → Vue 3 對照範例
- Pinia Store 架構設計詳解
- 元件化拆分策略
- 詳細的函數轉換範例
- 最佳實踐建議

### ⚡ 快速開始（初始化）

#### 準備開始 Vue 3 開發？
👉 **[VUE3-QUICKSTART.md](./VUE3-QUICKSTART.md)**
- Vue 3 專案初始化完整步驟
- Vite 配置說明
- TypeScript 設定
- Vant 4 整合
- Pinia Store 建立
- Capacitor 配置（iOS 打包）
- 開發與建構命令

### 📋 實施計劃（週次規劃）

#### 想了解完整的 8 週開發規劃？
👉 **[plans/2026-02-13-vue3-migration-plan.md](./plans/2026-02-13-vue3-migration-plan.md)**
- Vue 3 遷移總規劃（8 週完整視圖）
- 每週詳細任務清單與驗收標準
- Pinia Stores 設計詳解
- Composables 架構設計
- TypeScript 類型定義規範
- 測試策略與性能優化
- 技術決策理由與風險應對

#### 想了解 Week 6 列印功能設計？
👉 **[plans/2026-02-15-printer-integration-design.md](./plans/2026-02-15-printer-integration-design.md)**
- 列印功能設計（階段 1：瀏覽器列印）
- PrinterStore 數據結構
- 收據格式設計（58mm/80mm）
- 中文對齊處理算法
- 列印佇列機制
- 錯誤處理策略
- 6 天開發時程規劃

---

## 📖 推薦閱讀路徑

### 🟢 新加入開發者（完整路線）
```
1. spec.md                                   → 了解功能需求與技術設計
2. task.md                                   → 了解開發計劃與進度
3. plans/2026-02-13-vue3-migration-plan.md   → 了解 8 週完整規劃
4. VUE3-QUICKSTART.md                        → 建立 Vue 3 專案
5. VUE3-MIGRATION-GUIDE.md                   → 準備代碼轉換
6. REFACTORING-SUMMARY.md                    → 理解現有架構（深入）
```

### 🟡 想快速上手（精簡路線）
```
1. spec.md                                   → 了解功能規格（30 分鐘）
2. task.md                                   → 了解開發計劃（20 分鐘）
3. plans/2026-02-13-vue3-migration-plan.md   → 瀏覽週次規劃（15 分鐘）
4. VUE3-QUICKSTART.md                        → 建立專案（1 小時）
```

### 🔵 項目經理/決策層（管理路線）
```
1. spec.md                                   → 功能與技術設計
2. task.md                                   → 開發進度與成功指標
3. plans/2026-02-13-vue3-migration-plan.md   → 完整實施規劃
4. DOCS-STRUCTURE.md                         → 理解文檔組織（參考）
```

### 🟣 只想深入理解架構（技術路線）
```
1. REFACTORING-SUMMARY.md   → 狀態管理架構
2. VUE3-MIGRATION-GUIDE.md  → 代碼轉換對照
```

---

## 🔑 核心概念速覽

### 當前架構（Prototype）

```javascript
// 統一的狀態管理
const appState = {
    config: { menuItems, categoryNames, discountTypes },
    cart: { items, currentCategory, orderCount },
    spec: { currentItem, qty, spicy, onion, garlic, sauce, ... },
    discount: { current, reason, rules, editingId },
    business: { businessDate, dailyStats, weeklyStats, monthlyStats },
    ui: { pendingCartUpdateFrame, cartNeedsUpdate, currentEditIndex }
};

// 狀態存取 API
StateManager.get('cart.items');
StateManager.set('cart.currentCategory', 'beef');
StateManager.push('cart.items', newItem);

// 工具函數
Utils.formatCurrency(1500);
Utils.generateOrderNumber('2026-02-08', 1);
```

### Vue 3 目標架構

```typescript
// Pinia Stores
useCartStore()      // 購物車狀態
useSpecStore()      // 規格選擇狀態
useDiscountStore()  // 折扣狀態
useBusinessStore()  // 營業統計狀態

// Vue 元件
MainMenu.vue        // 主選單
CartSidebar.vue     // 購物車側欄
CheckoutModal.vue   // 結帳彈窗
SpecModal.vue       // 規格選擇彈窗
ReportPage.vue      // 報表頁面
```

---

## 📊 當前進度與版本

### ✅ 已完成
- [x] 可操作原型（HTML/CSS/JavaScript）
- [x] 點餐、結帳、規格選擇功能
- [x] 銷售統計、歷史查詢、每日結帳條
- [x] 觸控優化、介面優化
- [x] 狀態管理架構重構
- [x] Vue 3 轉換準備工作

### ⏳ 進行中
- [ ] Vue 3 專案建置
- [ ] 元件化拆分
- [ ] Pinia Store 實作

### 📋 待開發
- [ ] IndexedDB 資料庫整合
- [ ] 列印機整合（ESC/POS）
- [ ] 測試與優化

---

## 🔗 相關資源

### 專案文件
- [專案總覽](../../CLAUDE.md) - 專案整體說明
- [原型檔案](../prototype.html) - 可操作原型

### 外部資源
- [Vue 3 官方文件](https://vuejs.org/)
- [Pinia 狀態管理](https://pinia.vuejs.org/)
- [Vant 4 UI 組件庫](https://vant-ui.github.io/vant/#/en-US)
- [Vite 建構工具](https://vitejs.dev/)
- [TypeScript 文件](https://www.typescriptlang.org/)

---

## 📝 文件維護

### 文件版本對照

| 文件 | 版本 | 最後更新 | 狀態 |
|------|------|----------|------|
| spec.md | v1.1 | 2026-02-14 | ✅ 最新 |
| task.md | v1.1 | 2026-02-14 | ✅ 最新 |
| REFACTORING-SUMMARY.md | v1.0 | 2026-02-08 | ✅ 最新 |
| VUE3-MIGRATION-GUIDE.md | v1.0 | 2026-02-08 | ✅ 最新 |
| VUE3-QUICKSTART.md | v1.0 | 2026-02-08 | ✅ 最新 |
| plans/2026-02-13-vue3-migration-plan.md | v1.1 | 2026-02-15 | ✅ 最新（更新 Week 6） |
| plans/2026-02-15-printer-integration-design.md | v1.0 | 2026-02-15 | ✅ 最新（新增） |

### 更新原則
- 每次重大更新後更新版本號
- 在文件末尾記錄更新日期
- 同步更新相關文件的交叉連結
- 保持文件間的一致性

---

## 💡 常見問題

**Q: 為什麼需要重構？**
A: 原型使用 20+ 個全域變數，難以維護。重構成統一的 appState 架構後，更容易轉換成 Vue 3 的 Pinia Store。

**Q: 向後兼容層是什麼？**
A: 為了讓現有程式碼正常運作，我們保留了原有的變數名稱，並讓它們指向 appState。

**Q: 什麼時候開始 Vue 3 轉換？**
A: 隨時可以開始！重構已完成，架構已對照 Pinia Store 設計。

**Q: 需要先學會 Vue 3 嗎？**
A: 建議先閱讀 [VUE3-MIGRATION-GUIDE.md](./VUE3-MIGRATION-GUIDE.md) 了解對照關係，再參考官方文件。

---

## 🤝 貢獻指南

### 如何更新文件
1. 確定更新的文件類型（規劃/遷移/重構）
2. 更新版本號和日期
3. 同步更新相關連結
4. 更新本 README 的進度追蹤
5. 提交變更並說明更新內容

### 文件撰寫建議
- ✅ 使用繁體中文
- ✅ 提供程式碼範例
- ✅ 包含快速參考表
- ✅ 保持文件間的一致性
- ✅ 定期更新進度

---

**文件維護者**：Claude Code Assistant
**專案網址**：https://hangrou.com.tw
**問題回報**：聯繫專案負責人
