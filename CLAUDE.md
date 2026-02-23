# CLAUDE.md - 夯肉 HANGROU 專案指南

## 專案概述

**專案名稱**：夯肉 HANGROU
**專案類型**：多專案儲存庫（Monorepo）
- 🌐 靜態行銷網站（已完成，營運中）
- 📱 iPad POS 點餐系統（原型開發中）

**重要規範**：
- ✅ **所有檔案、註解、變數命名必須使用繁體中文**
- ✅ **使用者介面文字必須使用繁體中文（台灣）**
- ✅ **文件說明必須使用繁體中文**
- ✅ **程式碼註解必須使用繁體中文**

## 業務資訊

### 基本資訊
- **品牌名稱**：夯肉 HANGROU
- **營業地點**：台中市北屯區致富路／致富一街（北屯攤夜市）
- **營業時間**：週一、三、五、六、日 17:00～23:00（週二、四休息）
- **聯絡電話**：0963-261-613
- **服務範圍**：夜市攤位服務

### 核心特色
- 日式炭火燒烤，使用優質炭火
- 菜品價格：NT$35 起，主打平價實在
- 北屯夜市知名攤位，當地人氣美食
- 提供電話訂餐服務

## 專案結構

```
hangrou/
├── 📱 pos/                          # iPad POS 點餐系統
│   ├── docs/                        # POS 專案文件
│   │   ├── spec.md                  # 功能規格及技術設計
│   │   ├── task.md                  # 開發計畫及進度追蹤
│   │   └── VUE3-QUICKSTART.md        # Vue 3 快速開始
│   ├── prototype.html               # 可操作原型（已完成）
│   ├── src/                         # POS 原始碼（待建立）
│   └── package.json                 # NPM 設定（待建立）
│
├── 🌐 website/                     # 靜態行銷網站
│   ├── index.html                  # 主頁面
│   ├── css/                        # 樣式檔案
│   │   └── style.css
│   ├── js/                         # JavaScript
│   │   └── main.js
│   ├── images/                     # 圖片資源
│   │   ├── about/
│   │   ├── hero/
│   │   ├── menu/
│   │   └── activity/
│   ├── .htaccess                   # Apache 設定
│   ├── robots.txt                  # 搜尋引擎爬蟲規則
│   ├── sitemap.xml                 # 網站地圖
│   ├── deploy.sh                   # 部署腳本
│   └── README.md                   # 網站說明
│
├── 📚 docs/                        # 共用文件
│   ├── DEPLOYMENT-GUIDE.md         # 部署指南
│   ├── SEO-CHECKLIST.md            # SEO 檢查清單
│   ├── IMAGES-GUIDE.md             # 圖片使用指南
│   ├── BBQKING-STYLE-GUIDE.md      # 設計風格指南
│   └── GITHUB-PAGES-DEPLOYMENT.md  # GitHub Pages 部署
│
├── .git/                           # Git 版本控制
├── .gitignore
├── CLAUDE.md                       # AI 助手專案指南（本檔案）
└── README.md                       # 專案總覽
```

## 子系統說明

### 🌐 靜態行銷網站（website/）

**技術堆疊**：純 HTML/CSS/JavaScript
**部署平台**：GitHub Pages、Cloudflare Pages 等靜態託管
**狀態**：✅ 已完成，營運中
**網址**：https://hangrou.com.tw

**功能特色**：
- 響應式設計（手機/平板/桌機）
- 暗黑模式切換
- Hero 輪播圖（5秒自動切換）
- 精選菜單分類展示
- SEO 優化（完整 Meta、Open Graph、JSON-LD）

詳細說明請參考：[website/README.md](website/README.md)

### 📱 iPad POS 點餐系統（pos/）

**技術堆疊**：Vue 3 + TypeScript + Vant 4
**平台**：iPad 9 (chrome 瀏覽器)
**資料庫**：IndexedDB（本地）
**列印**：ESC/POS 協定（網路列印機）
**開發環境**：Node.js 24.13.1（必要）
**狀態**：🎨 原型開發中（可操作原型已完成）

**當前進度**：
- ✅ 可操作原型（`pos/prototype.html`）
- ✅ 點餐系統（網格化選單、即時購物車）
- ✅ **結帳系統完成**（現金付款、找零計算、訂單生成）- Week 5 完成（2026-02-14）
- ✅ 規格選擇（辣度、客製化備註、飲料規格）
- ✅ 折扣系統（品項折扣、自動折扣、手動折扣）
- ✅ **折扣規則使用次數顯示**（購物車、結帳、訂單明細）- 2026-02-14 新增
- ✅ 銷售統計（日/週/月報表、歷史查詢、即時統計）
- ✅ 每日結帳條（營業統計、銷售明細、匯出）
- ✅ 觸控優化（零延遲響應、防止縮放）
- ✅ **狀態管理重構完成**（統一 appState、StateManager、Utils，準備 Vue 3 轉換）
- ✅ **Vue 3 專案初始化完成**（Vite + TypeScript + Pinia + Vant 4）- 2026-02-13
- ✅ **列印功能完成**（階段 1 - 瀏覽器列印）- Week 6 完成（2026-02-16）
- ✅ **庫存管理系統完成（Phase 1）**- Week 7 完成（2026-02-17）
  - 類型定義（Inventory, RestockRecord, LowStockItem）
  - IndexedDB 資料庫服務（Dexie.js）
  - InventoryStore（Pinia）
  - 初始庫存設定組件
  - 庫存總覽組件（低庫存視覺標記）
  - 進貨表單組件
  - 進貨歷史組件（篩選與查詢）
  - 低庫存預警（徽章提示、詳細提示）
  - 完整測試清單
- ⏳ Vue 3 組件開發（持續進行中）
- ⏳ 藍牙列印機整合（階段 2，待開發）
- ⏳ 庫存管理 Phase 2（自動扣減、進貨統計，待開發）

**原型功能**：
- 📍 主畫面：分類切換、選單展示、購物車管理
- 🎯 規格選擇：
  - 辣度選擇：不辣、微辣、中辣、大辣
  - 蔵選擇：正常、蔥多、蔥少、去蔥（按鈕式）
  - 蒜選擇：正常、蒜多、蒜少、去蒜（按鈕式）
  - 醬選擇：正常、醬多、醬少、去醬（按鈕式）
  - **飲料規格**：
    - 溫度選擇：冰、熱（按鈕式）
    - 冰塊選擇：正常冰、少冰、去冰（選「冰」時顯示）
    - 甜度選擇：全糖、少糖、半糖、微糖、無糖（按鈕式，啤酒除外）
    - 正常冰和全糖不顯示（簡化顯示）
  - 自訂備註輸入
  - 數量調整
  - **品項折扣**：
    - 快速折扣：-$10、-$20、-$50
    - 自訂金額輸入
    - 清除品項折扣
    - 折扣金額顯示
- 💳 結帳流程：
  - 訂單確認（含規格資訊）
  - **小計**：品項折扣後的金額（已扣除品項折扣）
  - **折扣顯示**：自動折扣 + 手動折扣（不含品項折扣）
  - **總計顯示**：小計 - 自動折扣 - 手動折扣
  - 現金付款（輸入驗證：僅允許數字）
  - 快速金額按鈕：
    - 累加模式：$100, $500, $1000 可累加
    - 收全額：一鍵填入應收總額
    - 歸零：清除輸入金額
  - 找零計算
  - 訂單編號格式：`#20260126001`（無 '-' 符號）
- 🏷️ 折扣優惠：
  - 單一品項折扣（例如：買3串烤香菇折$5）
  - 分類折扣（例如：買3串任何雞肉品項折$5）
  - 總數量折扣（例如：購物車滿5串任何品項折$20）
  - **依價格折扣**（例如：買3串 $35 的品項折$5）- 2026-02-14 新增
  - **品項折扣**：點擊品項時可設定個別折扣（快速金額、自訂）
  - 支援多個折扣規則同時套用
  - **折扣詳細顯示**：購物車和訂單明細顯示具體折扣規則名稱
  - **折扣規則使用次數顯示**（2026-02-14 新增）：
    - 購物車顯示「N 個優惠生效中」（CartFooter.vue）
    - 結帳畫面詳細列出各規則名稱及使用次數（如：「購買 3 串烤香菇 x2 -$10」）（DiscountSection.vue）
    - 訂單明細完整顯示折扣使用情況（CheckoutModal.vue）
- 📱 觸控優化：
  - **零延遲觸控響應**：使用 touchstart 事件替代 click，消除瀏覽器 300ms 延遲
  - **移除過渡動畫**：所有按鈕移除 transition，提升反應速度
  - **觸覺回饋**：支援震動回饋（Vibration API，10ms 輕微震動）
  - **視覺回饋**：即時按下效果（.pressed 類）
  - **防止干擾**：禁止雙指縮放、雙擊放大、長按選單
  - **輸入框優化**：輸入框仍可正常選取文字
  - **優化的按鈕**：
    - ✅ 菜單項目：連續點擊即時加入購物車
    - ✅ 數量增減：連續點擊無延遲
    - ✅ 快速金額：連續點擊不同金額無卡頓
    - ✅ 刪除按鈕：即時響應
- ⚙️ 設定管理：新增/編輯/刪除折扣規則
- 📊 銷售報表：
  - 原價營業額統計（未折扣）
  - 今日總折扣金額
  - 今日利潤（原價 - 折扣）
  - 熱銷商品 TOP 10（顯示排名、品項、數量、營業額）
  - **折扣明細**：顯示每個折扣規則的使用次數和總折扣金額
  - **訂單數區塊**：右下角顯示「>> 詳細資料」提示，懸停時變色，點擊查看訂單明細
  - 分類統計、時段分析
  - **歷史查詢**：
    - 日報表：日期選擇器、今日/昨日快速切換
    - 週報表：週選擇器、本週/上週快速切換
    - 月報表：月份選擇器、本月/上月快速切換
  - **訂單明細列表**：
    - **折疊功能**：預設收起，點擊訂單標題展開/收起明細
    - **批次操作**：搜尋框下方提供「全部展開」和「全部收起」小連結
    - **即時響應**：移除動畫效果，點擊立即展開/收起，無卡頓
    - **箭頭切換**：▶ → ▼ 即時切換（無動畫延遲）
    - **遞減排序**：依訂單編號遞減排序（最新訂單在最上方）
    - **懸停效果**：滑鼠懸停背景變色，點擊有壓下效果
    - **折扣顯示優化**：
      - **訂單標題右邊**：顯示完整折扣（品項折扣 + 自動折扣 + 手動折扣）
      - **小計下方**：顯示折扣（自動折扣 + 手動折扣，不含品項折扣）
      - **品項明細**：獨立顯示品項折扣欄位（💰 品項折扣：-$XX）
      - **計算邏輯**：小計（品項折扣後）- 自動折扣 - 手動折扣 = 總計
  - **每日結帳條**：
    - 完整銷售明細列表
    - **匯出結帳明細**（支援日期區間查詢匯出）
      - 自動讀取日期選擇器
      - 合併多天統計資料
      - 依日期和訂單號排序
      - 智能檔名（單日/區間）
      - 區間查詢保留匯出按鈕
    - 營業日關帳功能
- 🧪 測試資料：
  - 生成過去7天測試資料
  - **使用實際品項**（可樂、啤酒）
  - **同一訂單燒烤類統一的口味**
  - **分別存儲 onion、garlic、sauce 欄位**
  - **飲料隨機生成溫度、冰塊、甜度**
  - 自動載入報表查詢
  - 清除測試資料
  - **系統重置**：🔄 清除所有資料並恢復初始狀態（請謹慎使用）
- 🖼️ **Modal 彈窗優化**：
  - Flexbox 佈局（`display: flex; flex-direction: column;`）
  - 最大高度 90vh，自動適應螢幕
  - Header 固定（`flex-shrink: 0`）
  - Body 自動填滿並可滾動（`flex: 1; overflow-y: auto;`）
  - 外層不出現 scrollbar
- 🔧 **狀態管理架構重構**（為 Vue 3 轉換做準備）：
  - **統一 appState 物件**：整合 20+ 全域變數，分類管理
    - `config`：選單品項、分類名稱、折扣類型
    - `cart`：購物車品項、當前分類、訂單計數
    - `spec`：規格選擇（辣度、蔵蒜醬、客製化、飲料規格、**當前品項折扣**）
    - `discount`：手動折扣、折扣規則、折扣原因
    - `business`：營業日、日統計、週統計、月統計
    - `ui`：UI 狀態（購物車更新、編輯索引）
  - **CONSTANTS 常數**：移除魔法數字（觸控閾值、震動時間等）
  - **StateManager 工具**：統一的狀態存取 API
    - `get(path)` - 取得狀態值
    - `set(path, value)` - 設定狀態值
    - `push(path, item)` - 新增到陣列
    - `removeFrom(path, index)` - 從陣列移除
  - **Utils 工具函數**：常用格式化和計算
    - `formatCurrency()` - 格式化金額
    - `generateOrderNumber()` - 生成訂單編號
    - `getCartTotal()` - 計算購物車總金額
    - `getCartTotalCount()` - 計算購物車總數量
  - **向後兼容層**：使用 `window` 物件確保現有程式碼正常運作
  - **移除重複變數宣告**：修復語法錯誤
  - 詳細說明：`pos/docs/REFACTORING-SUMMARY.md`
- 📦 **庫存管理系統**（Phase 1 - Vue 3 實現，2026-02-17 完成）：
  - **初始庫存設定**：
    - 批量設定所有14個品項的初始庫存和單位
    - 支援6種單位：串、瓶、公斤、份、個、盒
    - 首次開啟自動引導設定
    - 資料持久化（Pinia + IndexedDB）
  - **庫存總覽**：
    - 顯示所有品項當前庫存
    - 統計卡片（總品項、有庫存、低庫存、無庫存）
    - 低庫存品項特殊標記（黃色背景、警告標籤）
    - 無庫存品項特殊標記（紅色背景、危險標籤）
    - 低庫存品項優先排序
  - **進貨管理**：
    - 選擇品項、輸入數量、供應商名稱
    - 進貨價格（選填）、進貨日期、備註
    - 即時顯示當前庫存
    - 表單驗證（品項、數量、供應商必填）
    - 自動更新庫存數量
    - 記錄進貨歷史到 IndexedDB
  - **進貨歷史**：
    - 顯示所有進貨記錄（按時間倒序）
    - 篩選功能（品項、供應商、日期範圍）
    - 統計資訊（記錄數、總數量、總金額）
    - 搜尋重置功能
  - **低庫存預警**：
    - 主頁面「庫存」按鈕徽章提示（顯示低庫存品項數量）
    - 庫存管理 Modal 頂部警告提示
    - 詳細顯示低庫存品項名稱和剩餘數量
    - 低庫存品項在列表中優先顯示
  - **架構設計**：
    - TypeScript 類型定義（Inventory, RestockRecord, LowStockItem）
    - IndexedDB 持久化（Dexie.js）
    - Pinia Store 狀態管理
    - Vue 3 Composition API 組件
    - Vant 4 UI 組件庫
  - **測試**：完整功能測試清單（`pos/docs/INVENTORY-TESTING-CHECKLIST.md`）

**快速測試原型**：
```bash
# 方法 1：直接用瀏覽器打開
open /Users/laikaiyue/Documents/Project/hangrou/pos/prototype.html

# 方法 2：使用本地伺服器
cd /Users/laikaiyue/Documents/Project/hangrou/pos
python -m http.server 8000
# 訪問 http://localhost:8000/prototype.html
```

詳細說明請參考：
- [pos/docs/README.md](pos/docs/README.md) - **POS 系統文件導覽（推薦入口）**
- [pos/docs/spec.md](pos/docs/spec.md) - 功能規格及技術設計
- [pos/docs/task.md](pos/docs/task.md) - 開發計畫及進度追蹤
- [pos/docs/REFACTORING-SUMMARY.md](pos/docs/REFACTORING-SUMMARY.md) - 狀態管理重構總結
- [pos/docs/VUE3-MIGRATION-GUIDE.md](pos/docs/VUE3-MIGRATION-GUIDE.md) - Vue 3 遷移指南
- [pos/docs/DOCS-STRUCTURE.md](pos/docs/DOCS-STRUCTURE.md) - 文件結構說明
- [pos/docs/INVENTORY-TESTING-CHECKLIST.md](pos/docs/INVENTORY-TESTING-CHECKLIST.md) - 庫存管理測試清單

## 網站設計系統

### 配色方案
```css
/* 亮色模式（預設） */
--primary-color: #FF6B35;     /* 活力橙紅 */
--secondary-color: #FF8C42;   /* 溫暖橙色 */
--accent-color: #2D3436;      /* 深灰 */
--bg-color: #FFFFFF;          /* 純白 */
--text-dark: #2D3436;         /* 深灰黑 */
--gray-light: #F8F9FA;        /* 淺灰背景 */

/* 暗黑模式 */
--bg-color: #1A1A1A;          /* 深黑 */
--card-bg: #252525;           /* 卡片背景 */
--text-dark: #DFE6E9;         /* 淺色文字 */
```

### 設計特點
- 現代暖色調風格
- 圓角卡片設計（12px border-radius）
- 平滑過渡動畫（0.3s ease）
- 支援亮色/暗黑模式切換
- 響應式佈局（桌面/平板/手機）

### 響應式斷點
- **桌面版**：> 968px
- **平板版**：768px - 968px
- **手機版**：< 768px

## 網站核心功能

### 1. 導航列
- 固定頂部導航（position: fixed）
- 暗黑模式切換按鈕（太陽/月亮圖示）
- 手機版漢堡選單
- 平滑滾動錨點導航
- 滾動時自動調整背景透明度

### 2. Hero 區域
- 三張圖片輪播（5秒自動切換）
- 背景圖片 + 漸層疊加層
- 支援手動點擊圓點切換
- 滑鼠懸停暫停輪播
- 滾動指示器動畫

### 3. 關於我們
- 三張卡片展示特色：
  - 正宗日式炭火
  - 新鮮精選食材
  - 親切現場服務
- 卡片懸停放大效果

### 4. 精選菜單
- 標籤式分類切換：
  - 🐔 雞肉
  - 🐂 牛肉
  - 🐖 豬肉
  - 🥬 蔬菜
  - 🍢 經典串燒
- 網格佈局展示菜品
- 每個菜品包含：圖片、名稱、描述、價格

### 5. 活動照片
- 8張照片網格展示
- 方形圖片（aspect-ratio: 1）
- 懸停縮放效果

### 6. 服務特色
- 四大特色卡片：
  - CP值超高
  - 適合聚餐
  - 當地人氣
  - 營業時間

### 7. 聯絡我們
- 營業資訊（地點、時間、電話）
- 快速聯絡卡片
- 不包含表單提交功能（靜態展示）

## 本地開發

### 靜態網站開發

```bash
# 進入網站目錄
cd website

# 啟動本地伺服器
python -m http.server 8000
# 或
npx http-server

# 訪問 http://localhost:8000
```

### POS 系統開發

**測試原型（當前階段）**：

```bash
# 方法 1：直接用瀏覽器打開
open /Users/laikaiyue/Documents/Project/hangrou/pos/prototype.html

# 方法 2：使用本地伺服器
cd /Users/laikaiyue/Documents/Project/hangrou/pos
python -m http.server 8000
# 訪問 http://localhost:8000/prototype.html
```

**原型功能測試清單**：

#### 點餐功能
- [ ] 點選商品加入購物車
- [ ] 調整商品數量
- [ ] 切換不同分類
- [ ] 測試規格選擇：
  - [ ] 選擇辣度（不辣、微辣、中辣、特辣）
  - [ ] 選擇客製化備註（少冰、去冰等）
  - [ ] 輸入自訂備註
  - [ ] 調整數量
  - [ ] 確認加入購物車
  - [ ] 驗證購物車顯示規格資訊

#### 折扣功能
- [ ] 測試四種自動折扣：
  - [ ] 單一品項折扣（例如：買3串烤香菇折$5）
  - [ ] 分類折扣（例如：買3串任何雞肉品項折$5）
  - [ ] 總數量折扣（例如：購物車滿5串任何品項折$20）
  - [ ] 依價格折扣（例如：買3串 $35 的品項折$5）
- [ ] 測試多個折扣同時套用
- [ ] 驗證購物車顯示具體折扣規則名稱（非泛稱「自動折扣」）
- [ ] 測試品項折扣：
  - [ ] 點擊品項時設定折扣（快速金額按鈕）
  - [ ] 自訂折扣金額
  - [ ] 清除品項折扣
  - [ ] 驗證購物車顯示品項折扣標籤
  - [ ] 驗證結帳畫面顯示品項折扣總計
  - [ ] 驗證總計包含品項折扣和自動折扣

#### 結帳功能
- [ ] 結帳流程（輸入金額、計算找零）
- [ ] 測試快速金額按鈕（累加模式）
- [ ] 測試「收全額」功能
- [ ] 測試「歸零」功能
- [ ] 驗證找零計算正確（含所有折扣）
- [ ] 完成付款並查看訂單編號格式（`#20260126001`）
- [ ] 驗證小計使用品項折扣後金額
- [ ] 驗證折扣顯示（自動折扣 + 手動折扣）
- [ ] 驗證總計計算正確（小計 - 折扣 = 總計）

#### 觸控優化
- [ ] 連續點擊菜單項目，無延遲感
- [ ] 連續點擊數量增減按鈕，反應即時
- [ ] 連續點擊不同快速金額按鈕，無卡頓
- [ ] 測試規格選擇按鈕觸控優化：
  - [ ] 快速連續點擊辣度按鈕（不辣→微辣→中辣→大辣），無延遲
  - [ ] 快速連續點擊胡椒按鈕（正常→胡椒多→胡椒少→去胡椒），無卡頓
  - [ ] 快速連續點擊醬按鈕（正常→醬多→醬少→去醬），無卡頓
  - [ ] 飲料規格快速切換（冰/熱、冰塊、甜度），無延遲
  - [ ] 統一規格快速切換（辣度、胡椒、醬），按鈕立即響應
  - [ ] 驗證按鈕按下有視覺回饋（縮小效果）
  - [ ] 測試震動回饋（如果 iPad 支援）
  - [ ] 驗證滾動時不會誤觸發按鈕
- [ ] 驗證沒有雙擊放大或雙指縮放

#### 銷售報表
- [ ] 查看銷售報表
- [ ] 驗證報表統計：
  - [ ] 營業額顯示原價（未折扣）
  - [ ] 今日總折扣金額正確
  - [ ] 今日利潤正確（原價 - 折扣）
  - [ ] 熱銷商品顯示簡潔（不顯示折扣）
  - [ ] 折扣明細正確顯示每個規則的使用次數和金額

#### 歷史查詢
- [ ] 測試日期查詢功能：
  - [ ] 日報表：選擇任意日期
  - [ ] 日報表：切換昨日
  - [ ] 週報表：選擇任意週
  - [ ] 週報表：切換上週
  - [ ] 月報表：選擇任意月份
  - [ ] 月報表：切換上月
- [ ] 生成測試資料（URL 加 `?test=true`）
- [ ] 驗證測試資料生成後自動載入報表
- [ ] 測試匯出 CSV 功能
  - [ ] 折扣明細正確顯示每個折扣規則的使用次數和金額
- [ ] 完成付款後查看統計更新

#### UI/UX 優化驗證
- [ ] 測試訂單數區塊提示
  - [ ] 驗證「>> 詳細資料」提示顯示在右下角
  - [ ] 驗證滑鼠懸停時文字變橙色並加粗
  - [ ] 驗證點擊可開啟訂單明細
- [ ] 測試訂單明細折疊功能
  - [ ] 驗證訂單預設為收起狀態
  - [ ] 驗證點擊訂單標題可展開/收起
  - [ ] 驗證箭頭從 ▶ 切換成 ▼（即時無延遲）
  - [ ] 驗證展開/收起無卡頓（移除動畫，即時響應）
  - [ ] 驗證訂單按編號遞減排序（最新在最上方）
  - [ ] 驗證懸停時背景變色效果
  - [ ] 驗證點擊有壓下效果
  - [ ] 測試批次操作功能
    - [ ] 驗證「全部展開」和「全部收起」連結顯示在搜尋框下方
    - [ ] 驗證連結為小文字樣式（非大按鈕）
    - [ ] 驗證點擊「全部展開」所有訂單同時展開
    - [ ] 驗證點擊「全部收起」所有訂單同時收起
    - [ ] 驗證批次操作無卡頓流暢
- [ ] 測試系統重置功能
  - [ ] 驗證按鈕名稱為「🔄 系統重置」
  - [ ] 驗證確認對話框說明清楚
  - [ ] 驗證執行後完全重置系統

#### 狀態管理架構驗證
- [ ] 驗證 appState 物件正確初始化
- [ ] 驗證 StateManager API 正常運作
- [ ] 驗證 Utils 工具函數正確運作
- [ ] 驗證向後兼容層正常運作（無語法錯誤）
- [ ] 驗證所有功能正常（點餐、結帳、報表）
- [ ] 檢查瀏覽器控制台無錯誤訊息

**Vue 3 專案開發（未來）**：

```bash
# 進入 POS 目錄
cd pos

# 初始化 Vue 3 專案
npm create vite@latest . -- --template vue-ts

# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev
```

詳細說明請參考：
- [pos/docs/README.md](pos/docs/README.md) - **POS 系統文件導覽（推薦入口）**
- [pos/docs/spec.md](pos/docs/spec.md) - 功能規格及技術設計
- [pos/docs/task.md](pos/docs/task.md) - 開發計畫及進度追蹤
- [pos/docs/VUE3-QUICKSTART.md](pos/docs/VUE3-QUICKSTART.md) - Vue 3 快速開始
- [pos/docs/VUE3-MIGRATION-GUIDE.md](pos/docs/VUE3-MIGRATION-GUIDE.md) - Vue 3 遷移指南

### 測試暗黑模式
1. 點擊右上角主題切換按鈕
2. 或檢查開發者工具 → 渲染 → 模擬媒體特徵 → prefers-color-scheme: dark

### 測試響應式
1. 開啟瀏覽器開發者工具（F12）
2. 點擊裝置工具列圖示（Ctrl+Shift+M / Cmd+Shift+M）
3. 選擇不同裝置預設

## 網站常用維護操作

### 更新菜單價格
在 `website/index.html` 中搜尋對應的菜品名稱，修改 `.menu-price` 內容：
```html
<p class="menu-price">NT$ 50</p>
```

### 新增菜品
複製現有的 `.menu-item` 結構，修改圖片、名稱、描述和價格：
```html
<div class="menu-item">
    <div class="menu-image">
        <img src="images/menu/your-image.jpg" alt="菜品名稱" loading="lazy">
    </div>
    <div class="menu-info">
        <h3>菜品名稱</h3>
        <p class="menu-desc">菜品描述</p>
        <p class="menu-price">NT$ 價格</p>
    </div>
</div>
```

### 更換主題顏色
在 `website/css/style.css` 的 `:root` 中修改 CSS 變數：
```css
:root {
    --primary-color: #FF6B35;
    --secondary-color: #FF8C42;
}
```

### 新增實際圖片
1. 將圖片放入 `website/images/` 對應子目錄
2. 在 HTML 中引用：`<img src="images/your-image.jpg" alt="描述" loading="lazy">`
3. 建議圖片尺寸：
   - 菜品圖片：600x400px
   - 活動照片：600x600px（方形）
   - Hero 背景：1920x1080px

### 修改聯絡資訊
需在多處更新：
1. `website/index.html` 頁尾區域
2. `website/index.html` 聯絡我們區域
3. `website/index.html` JSON-LD 結構化資料
4. `README.md` 文件

## 部署

### 靜態網站部署

#### GitHub Pages
```bash
cd website
./deploy.sh
```

#### Cloudflare Pages
1. 連接 GitHub 儲存庫
2. 設定輸出目錄：`website`
3. 自動部署

#### 靜態託管服務
上傳 `website/` 目錄到任何靜態託管服務

### POS 系統部署（未來）
參考：[docs/DEPLOYMENT-GUIDE.md](docs/DEPLOYMENT-GUIDE.md)

## SEO 優化

### 已實作
- ✅ 完整的 Meta 標籤（title, description, keywords）
- ✅ Open Graph 標籤（Facebook/LinkedIn 分享）
- ✅ Twitter Card 標籤
- ✅ JSON-LD 結構化資料：
  - Restaurant 類型
  - LocalBusiness 類型
  - Service 類型
- ✅ Canonical URL
- ✅ 語意化 HTML5 標籤
- ✅ 圖片 alt 屬性
- ✅ 響應式設計（行動裝置友善）

### 重要 URL
- **主網域**：https://hangrou.com.tw/
- **OG 圖片路徑**：/images/og-image.jpg（需新增）
- **Twitter Card 圖片**：/images/twitter-card.jpg（需新增）

## 開發注意事項

### 圖片優化
- 所有圖片使用 `loading="lazy"` 懶載入
- 使用 WebP 格式可減小檔案大小
- Hero 背景圖使用 `background-attachment: fixed` 實現視差效果

### 效能優化
- Google Fonts 使用 `preconnect` 預先連線
- CSS 動畫使用 `transform` 和 `opacity`（GPU 加速）
- 避免layout shift（CLS）

### 瀏覽器相容性
- 使用 CSS 變數（IE 不支援）
- IntersectionObserver（現代瀏覽器）
- LocalStorage（需瀏覽器支援）

### 響應式注意事項
- 手機版選單寬度 100%
- 卡片網格使用 `repeat(auto-fit, minmax(...))` 自動適應
- 字體大小使用相對單位（rem）

### 語言與文字規範（繁體中文）

#### 📌 基本原則
**所有專案內容必須使用繁體中文（台灣）**

#### 檔案命名與變數
- ✅ 使用英文命名檔案和變數（程式碼標準）
- ✅ 例如：`prototype.html`, `dailyStats`, `updateCart()`
- ✅ 註解使用繁體中文說明

#### 使用者介面文字
- ✅ **必須使用繁體中文（台灣）**
- ✅ 正確用語：
  - ✓ 點餐系統（非「点餐系统」）
  - ✓ 結帳（非「结账」）
  - ✓ 購物車（非「购物车」）
  - ✓ 營業額（非「营业额」）
  - ✓ 訂單（非「订单」）
  - ✓ 統計（非「统计」）
  - ✓ 報表（非「报表」）

#### 常見用語對照
| 正確（繁體中文） | 錯誤（簡體中文） |
|----------------|----------------|
| 點餐 | 点餐 |
| 結帳 | 结账 |
| 購物車 | 购物车 |
| 營業額 | 营业额 |
| 訂單 | 订单 |
| 統計 | 统计 |
| 報表 | 报表 |
| 營收 | 营收 |
| 營運 | 运营 |
| 專案 | 项目 |
| 網路 | 网络 |
| 網頁 | 网页 |
| 線上 | 线上 |
| 標籤 | 标签 |
| 圖示 | 图标 |
| 圖片 | 图片 |
| 資料 | 数据 |
| 帳號 | 账号 |
| 密碼 | 密码 |
| 標準 | 标准 |
| 確認 | 确认 |
| 取消 | 取消 |
| 刪除 | 删除 |
| 新增 | 新增 |
| 修改 | 修改 |

#### 程式碼註解
```javascript
// ✅ 正確：註解使用繁體中文
// 更新購物車顯示
function updateCart() {
    // 計算總金額
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    // 更新 UI
    document.getElementById('cartTotal').textContent = `$${total}`;
}
```

#### 文件說明
- ✅ 所有 Markdown 文件必須使用繁體中文
- ✅ README、說明書、註解全部使用繁體中文
- ✅ API 文件、變數說明使用繁體中文

## 程式碼風格約定

### HTML
- 使用語意化標籤（nav, section, footer 等）
- 屬性值使用雙引號
- 自閉合標籤不需要斜線

### CSS
- 使用 CSS 變數定義顏色和尺寸
- BEM 命名規範（部分使用）
- 手機優先的響應式設計
- 使用 flexbox 和 grid 佈局

### JavaScript
- 使用 const/let（不使用 var）
- 箭頭函式
- 事件委託優化效能
- 清晰的註解分塊

### Vue 3 + TypeScript（POS 系統）
- 使用 Composition API
- 型別嚴格模式
- Pinia 狀態管理
- 單一檔案組件（SFC）

## 維護建議

### 定期檢查
- [ ] 驗證所有圖片連結正常
- [ ] 測試所有互動功能
- [ ] 檢查 SEO 評分
- [ ] 更新 JSON-LD 資料（如有變更）
- [ ] 測試表單功能（如新增）

### 內容更新
- 定期更新活動照片
- 新增季節性菜單
- 更新營業時間（如有調整）
- 新增客戶評價

### 效能監控
- 使用 Google PageSpeed Insights 測試
- 目標：手機版 > 90，桌面版 > 95
- 檢查 Largest Contentful Paint (LCP)
- 檢查 Cumulative Layout Shift (CLS)

## 疑難排解

### 常見問題

**問題**：輪播圖不切換
- 檢查 JavaScript 是否正確載入
- 檢查 `.hero-slide` 和 `.dot` 元素是否存在

**問題**：暗黑模式不生效
- 清除瀏覽器快取和 localStorage
- 檢查 CSS 變數是否正確定義

**問題**：圖片顯示不正常
- 檢查圖片路徑是否正確（注意相對路徑）
- 確認圖片檔案已上傳至 `website/images/`

**問題**：手機版選單無法開啟
- 檢查漢堡按鈕和選單的 ID 是否符合
- 檢查 CSS 媒體查詢是否生效

## 相關文件

### 專案總覽
- [README.md](README.md) - 專案整體說明

### 網站相關
- [website/README.md](website/README.md) - 網站詳細說明
- [docs/DEPLOYMENT-GUIDE.md](docs/DEPLOYMENT-GUIDE.md) - 部署指南
- [docs/SEO-CHECKLIST.md](docs/SEO-CHECKLIST.md) - SEO 檢查清單
- [docs/IMAGES-GUIDE.md](docs/IMAGES-GUIDE.md) - 圖片使用指南
- [docs/BBQKING-STYLE-GUIDE.md](docs/BBQKING-STYLE-GUIDE.md) - 設計風格指南
- [docs/GITHUB-PAGES-DEPLOYMENT.md](docs/GITHUB-PAGES-DEPLOYMENT.md) - GitHub Pages 部署

### POS 系統相關
- [pos/docs/README.md](pos/docs/README.md) - **POS 系統文件導覽（推薦入口）**
- [pos/docs/spec.md](pos/docs/spec.md) - 功能規格及技術設計
- [pos/docs/task.md](pos/docs/task.md) - 開發計畫及進度追蹤
- [pos/docs/REFACTORING-SUMMARY.md](pos/docs/REFACTORING-SUMMARY.md) - 狀態管理重構總結
- [pos/docs/VUE3-MIGRATION-GUIDE.md](pos/docs/VUE3-MIGRATION-GUIDE.md) - Vue 3 遷移指南
- [pos/docs/VUE3-QUICKSTART.md](pos/docs/VUE3-QUICKSTART.md) - Vue 3 快速開始
- [pos/docs/DOCS-STRUCTURE.md](pos/docs/DOCS-STRUCTURE.md) - 文件結構說明

## 發展階段

### Phase 1：靜態網站 ✅
- 品牌展示網站
- SEO 優化
- 響應式設計
- 部署上線（https://hangrou.com.tw）

### Phase 2：iPad POS 系統 🎨
**當前狀態：Week 7 庫存管理完成，Vue 3 專案持續開發中**

**已完成**：
- ✅ 可操作原型（HTML/CSS/JavaScript）
- ✅ 點餐功能（分類切換、選單展示、購物車）
- ✅ **結帳功能完整實現**（Week 5 完成，2026-02-14）
  - 結帳 Modal 介面（CheckoutModal.vue）
  - 訂單摘要顯示（OrderSummary.vue）
  - 折扣區塊（DiscountSection.vue）
  - 付款輸入（PaymentInput.vue）
  - 找零顯示（ChangeDisplay.vue）
  - 購物車底部（CartFooter.vue）
  - 訂單編號生成（useOrderNumber composable）
  - 現金付款計算與找零
  - 訂單資料結構完整儲存
  - 訂單儲存到 business store
- ✅ **Bug 修復**（2026-02-14）
  - 修復結帳按鈕無法點擊問題（store 屬性名稱：`discountStore.current` → `discountStore.manualDiscount`）
  - 修復訂單編號生成錯誤（函數名稱和計數邏輯：`generateOrderNumber` → `generateNextOrderNumber`，加上 `+1`）
  - 修復 formatCurrency undefined 錯誤（處理 `undefined` 值：`amount || 0`）
  - 修復訂單明細不顯示問題（Order 結構完整性：添加 `timestamp`、`businessDate`、`finalPrice`）
  - 修復折扣規則不顯示問題（discountDetails 生成邏輯）
  - 修復折扣規則使用次數計算（`times = Math.floor(qualifiedQty / rule.quantity)`）
  - 統一購物車、結帳、訂單明細折扣顯示邏輯
- ✅ **折扣規則使用次數顯示**（2026-02-14 新增）
  - 購物車顯示「N 個優惠生效中」（CartFooter.vue：`activeRuleCount`）
  - 結帳畫面詳細列出各規則名稱及使用次數（DiscountSection.vue：`autoDiscountDetails`）
  - 訂單明細完整顯示折扣使用情況（CheckoutModal.vue：`discountDetails` 生成）
- ✅ 規格選擇（辣度、蔥/蒜/醬按鈕式、客製化備註）
- ✅ 品項折扣（規格選擇時設定、快速金額、自訂）
- ✅ 折扣系統（單一品項、分類、總數量、依價格）
- ✅ 銷售統計（日/週/月報表、即時統計）
- ✅ 歷史查詢（日期選擇、快速切換）
- ✅ 每日結帳條（銷售明細、匯出 CSV）
- ✅ 分類銷售占比
- ✅ 時段分析
- ✅ 熱銷商品 TOP 10
- ✅ 折扣明細統計
- ✅ 觸控優化（零延遲響應、觸覺回饋、防止干擾）
- ✅ 測試資料生成（過去7天）
- ✅ 口味調整（特辣改大辣、蔥/蒜/醬依序按鈕）
- ✅ 修正所有繁體中文亂碼
- ✅ **狀態管理架構重構**（appState、StateManager、Utils、向後兼容層）
- ✅ **Vue 3 專案初始化**（Vite + TypeScript + Pinia + Vant 4，2026-02-13）
- ✅ **UI/UX 優化改進**（訂單明細折疊、批次操作、Modal 滾動優化）
- ✅ **列印功能完成**（階段 1 - 瀏覽器列印）- Week 6 完成（2026-02-16）
- ✅ **庫存管理系統完成（Phase 1）**- Week 7 完成（2026-02-17）
  - 類型定義（Inventory, RestockRecord, LowStockItem）
  - IndexedDB 資料庫服務（Dexie.js）
  - InventoryStore（Pinia）
  - 初始庫存設定組件（InitialStockModal.vue）
  - 庫存總覽組件（InventoryOverview.vue）
  - 進貨表單組件（RestockForm.vue）
  - 進貨歷史組件（RestockHistory.vue）
  - 庫存管理主 Modal（InventoryModal.vue）
  - 低庫存預警（徽章提示、詳細提示、視覺標記）
  - 完整測試清單（INVENTORY-TESTING-CHECKLIST.md）
  - 整合到主應用（主頁面「📦 庫存」按鈕）

**待開發**：
- ⏳ Vue 3 組件持續開發
- ⏳ 折扣規則管理介面（DiscountRulesModal.vue）
- ⏳ 報表系統完整實現（ReportsModal.vue）
- ⏳ 列印機整合（ESC/POS 協定，網路列印機）
- ⏳ 完整測試與效能優化

**測試原型**：
```bash
# 快速測試
open /Users/laikaiyue/Documents/Project/hangrou/pos/prototype.html

# 或使用本地伺服器
cd /Users/laikaiyue/Documents/Project/hangrou/pos
python -m http.server 8000
```

### Phase 3：庫存管理與進階功能 📦
**當前狀態：Phase 1 完成（2026-02-17）**

**已完成**：
- ✅ 庫存進貨管理（Phase 1）
- ✅ 庫存預警系統（Phase 1）
- ✅ 初始庫存設定（Phase 1）
- ✅ 進貨歷史查詢（Phase 1）

**待開發**：
- ⏳ 自動庫存扣減（Phase 2）
- ⏳ 庫存盤點功能（Phase 2）
- ⏳ 進貨統計分析（Phase 2）
- ⏳ 供應商管理（Phase 2）
- ⏳ 安全庫存自動調整（Phase 3）
- ⏳ 庫存成本計算（Phase 3）

### Phase 4：功能擴展 📋
- 會員系統
- 掃碼點餐
- 外送整合
- 行銷推播
- Capacitor 打包為 iOS App
- PWA 漸進式 Web App
- 電子付款整合

---

**最後更新**：2026-02-17
**維護者**：Claude Code Assistant
**專案狀態**：多專案管理（網站已營運，POS Week 7 庫存管理完成，Vue 3 開發中）

**Week 7 更新重點**（2026-02-17）：
- ✅ **庫存管理系統完整實現**（Phase 1）
- ✅ **建立 9 個檔案**（類型、Store、服務、4個組件）
- ✅ **整合到主應用**（主頁面「📦 庫存」按鈕、徽章提示）
- ✅ **低庫存預警強化**（視覺標記、詳細提示）
- ✅ **完整測試清單**（INVENTORY-TESTING-CHECKLIST.md）

**Week 6 更新重點**（2026-02-16）：
- ✅ **列印功能完整實現**（階段 1 - 瀏覽器列印）
- ✅ **建立列印架構**（PrinterStore、PrintService、類型定義）
- ✅ **整合自動列印**（CheckoutModal 自動列印、錯誤處理）
- ✅ **新增列印設定介面**（SettingsModal 列印設定標籤頁）
- ✅ **實作訂單重新列印**（ReportsModal 重新列印按鈕）
- ✅ **列印佇列機制**（失敗訂單批次重印）
- ✅ **建立測試檢查清單**（功能測試、格式驗證、UX 測試）
- ✅ **結帳功能完整實現並測試通過**
- ✅ **修復 7 個關鍵 bug**（結帳流程、訂單生成、折扣顯示）
- ✅ **新增折扣規則使用次數顯示**（購物車、結帳、訂單明細）
- ✅ **統一折扣顯示邏輯**（計算方式一致，顯示清晰明確）

**語言規範**：✅ 所有檔案、註解、UI 文字必須使用繁體中文（台灣）

**檔案編碼規範**：✅ 所有檔案必須使用 UTF-8 編碼，避免亂碼產生

**觸控優化完成**：✅ 所有按鈕已使用 touchstart 事件（主畫面、規格選擇、購物車、結帳），快速連續點擊無卡頓
