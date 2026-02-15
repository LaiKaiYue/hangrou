# Week 6 列印功能設計文件

**日期**：2026-02-15
**作者**：Claude Code Assistant
**版本**：1.0
**階段**：Phase 1 - 瀏覽器列印

---

## 📋 專案背景

### 需求概述

夯肉 HANGROU POS 系統需要列印功能，用於結帳後列印訂單收據。基於以下考量，採用**漸進式混合方案**：

1. **網路環境不穩定**：夜市攤位使用手機熱點或可能完全離線
2. **硬體尚未購買**：列印機型號未確定，需先驗證流程
3. **部署計劃**：先用 Chrome 瀏覽器測試，之後打包成 iOS App
4. **列印需求**：一台列印機，可設定列印份數

### 分階段實施

**🎯 Phase 1（本週 Week 6）- 瀏覽器列印**
- 使用瀏覽器原生 `window.print()` API
- 不需要購買列印機即可驗證流程
- 可列印到 PDF 或任何印表機
- 完整實作列印格式、設定、錯誤處理

**🎯 Phase 2（Week 7-8）- 藍牙列印機整合**
- 打包成 iOS App（Capacitor）
- 整合藍牙熱感式列印機
- 使用 ESC/POS 協定
- 完全離線運作

---

## 🏗️ 架構設計

### 系統架構

```
CheckoutModal（結帳完成）
     ↓
usePrinter composable（列印邏輯）
     ↓
PrintService（格式化 + 發送）
     ↓
瀏覽器 window.print() / 藍牙列印機（未來）
```

### 檔案結構

```
src/
├── stores/
│   └── printer.ts              # 新增：列印機設定 store
├── services/
│   └── printService.ts         # 新增：列印格式化服務
├── composables/
│   └── usePrinter.ts           # 擴展：新增瀏覽器列印
├── components/
│   ├── modals/
│   │   ├── CheckoutModal.vue   # 修改：整合列印
│   │   └── SettingsModal.vue   # 修改：新增列印設定頁
│   └── reports/
│       └── OrderDetailItem.vue # 新增：訂單明細項（含重新列印）
└── types/
    └── printer.ts              # 新增：列印相關類型定義
```

### 模組職責

| 模組 | 職責 |
|------|------|
| `PrinterStore` | 管理列印設定、狀態、佇列 |
| `PrintService` | 格式化訂單為列印文字 |
| `usePrinter` | 提供列印方法和狀態 |
| `CheckoutModal` | 結帳完成後觸發自動列印 |
| `SettingsModal` | 列印設定 UI |
| `OrderDetailItem` | 訂單明細重新列印 |

---

## 📊 數據結構

### PrinterStore 狀態

```typescript
interface PrinterState {
  // 列印模式
  mode: 'browser' | 'bluetooth'

  // 列印設定
  settings: {
    autoPrint: boolean        // 結帳後自動列印
    copies: number            // 列印份數（1-5）
    paperWidth: 58 | 80       // 紙張寬度（mm）
  }

  // 藍牙列印機資訊（未來使用）
  bluetoothPrinter: {
    name: string | null
    address: string | null
    connected: boolean
  }

  // 列印狀態
  status: 'idle' | 'printing' | 'error'
  errorMessage: string

  // 列印歷史
  lastPrintedOrder: string | null  // 訂單編號

  // 列印佇列（失敗時暫存）
  printQueue: string[]  // 待列印的訂單編號
}
```

### 列印格式配置

```typescript
interface PrintFormat {
  // 店家資訊
  storeName: string
  storeAddress: string
  storePhone: string
  storeHours: string

  // 版面設定
  width: number              // 字元寬度（58mm → 32字元，80mm → 48字元）
  fontSize: 'small' | 'normal' | 'large'

  // 內容顯示
  showOriginalPrice: boolean  // 是否顯示原價
  showItemDiscount: boolean   // 是否顯示品項折扣
  showSpecs: boolean          // 是否顯示規格（辣度、蔥蒜醬等）
  showDiscountDetails: boolean // 是否顯示折扣明細
}
```

### 列印錯誤類型

```typescript
enum PrintErrorType {
  BROWSER_BLOCKED = 'browser_blocked',    // 瀏覽器阻擋彈窗
  USER_CANCELLED = 'user_cancelled',      // 用戶取消列印
  PRINTER_UNAVAILABLE = 'unavailable',    // 找不到印表機
  UNKNOWN = 'unknown'                      // 未知錯誤
}

const ERROR_MESSAGES = {
  browser_blocked: '瀏覽器阻擋列印視窗，請允許彈窗後重試',
  user_cancelled: '已取消列印',
  unavailable: '找不到可用的印表機',
  unknown: '列印失敗，請稍後重試'
}
```

---

## 🎨 列印格式設計

### 收據模板

```
========================================
          夯肉 HANGROU
========================================

訂單編號：#20260215001
日期時間：2026-02-15 18:30:25
----------------------------------------

品項                數量  單價    小計
----------------------------------------
烤雞腿串              x2   $50    $100
  (中辣、蔥多、蒜少)
  品項折扣：-$10

烤香菇                x3   $35    $105
  (微辣)

可樂（冰）            x1   $25     $25
  (少冰、半糖)
----------------------------------------

原價總額：                        $240
品項折扣：                        -$10
小計：                            $230
自動折扣：                        -$10
  購買 3 串烤香菇 -$10
----------------------------------------
應付金額：                        $220
實付金額：                        $500
找零：                            $280
========================================

         感謝您的光臨！

地址：台中市北屯區致富路/致富一街
電話：0963-261-613
營業時間：週一、三、五、六、日
        17:00～23:00
========================================


```

### 格式化策略

**1. 動態欄位寬度計算**

```typescript
const calculateColumnWidths = (paperWidth: 58 | 80) => {
  const totalChars = paperWidth === 58 ? 32 : 48
  return {
    name: Math.floor(totalChars * 0.5),     // 品項名稱 50%
    qty: 4,                                   // 數量固定 4 字元
    price: Math.floor(totalChars * 0.2),     // 單價 20%
    subtotal: Math.floor(totalChars * 0.25)  // 小計 25%
  }
}
```

**2. 中文對齊處理**

```typescript
// 全形字元（中文）= 2 字元寬度
// 半形字元（英數）= 1 字元寬度
const getDisplayWidth = (text: string): number => {
  let width = 0
  for (const char of text) {
    // 中文、全形符號計 2，其他計 1
    width += char.match(/[\u4e00-\u9fa5\uff00-\uffff]/) ? 2 : 1
  }
  return width
}

const padChinese = (text: string, targetWidth: number, align: 'left' | 'right' = 'left'): string => {
  const currentWidth = getDisplayWidth(text)
  const padding = ' '.repeat(Math.max(0, targetWidth - currentWidth))
  return align === 'left' ? text + padding : padding + text
}
```

**3. 區段分隔線**

```typescript
const SEPARATOR_FULL = '='.repeat(40)      // 主要分隔
const SEPARATOR_LIGHT = '-'.repeat(40)     // 次要分隔
```

---

## 🔧 核心功能實作

### 1. PrintService（列印服務）

**主要方法**：

```typescript
class PrintService {
  /**
   * 格式化訂單為列印文字
   */
  formatReceipt(order: Order, format: PrintFormat): string {
    const lines: string[] = []

    // 店名區塊
    lines.push(SEPARATOR_FULL)
    lines.push(this.centerText(format.storeName, format.width))
    lines.push(SEPARATOR_FULL)
    lines.push('')

    // 訂單資訊區塊
    lines.push(`訂單編號：${order.orderNumber}`)
    lines.push(`日期時間：${formatDateTime(order.timestamp)}`)
    lines.push(SEPARATOR_LIGHT)
    lines.push('')

    // 品項明細區塊
    lines.push(this.formatItemsHeader(format))
    lines.push(SEPARATOR_LIGHT)
    order.items.forEach(item => {
      lines.push(...this.formatItem(item, format))
    })
    lines.push(SEPARATOR_LIGHT)
    lines.push('')

    // 金額統計區塊
    lines.push(...this.formatTotals(order, format))

    // 店家資訊區塊
    lines.push('')
    lines.push(this.centerText('感謝您的光臨！', format.width))
    lines.push('')
    lines.push(`地址：${format.storeAddress}`)
    lines.push(`電話：${format.storePhone}`)
    lines.push(`營業時間：${format.storeHours}`)
    lines.push(SEPARATOR_FULL)
    lines.push('')
    lines.push('')

    return lines.join('\n')
  }

  /**
   * 透過瀏覽器列印
   */
  printViaBrowser(content: string, copies: number): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // 創建隱藏的 iframe
        const iframe = document.createElement('iframe')
        iframe.style.display = 'none'
        document.body.appendChild(iframe)

        // 寫入 HTML
        const doc = iframe.contentWindow?.document
        if (!doc) throw new Error('無法創建列印文件')

        doc.open()
        doc.write(`
          <html>
            <head>
              <meta charset="UTF-8">
              <title>收據列印</title>
              <style>
                @media print {
                  @page {
                    margin: 0;
                    size: 58mm auto;
                  }
                  body {
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    white-space: pre;
                    margin: 10px;
                    line-height: 1.2;
                  }
                }
                @media screen {
                  body {
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    white-space: pre;
                    margin: 20px;
                    background: #f5f5f5;
                  }
                }
              </style>
            </head>
            <body>${content.replace(/\n/g, '<br>')}</body>
          </html>
        `)
        doc.close()

        // 等待內容載入
        iframe.onload = () => {
          // 執行列印（支援多份）
          for (let i = 0; i < copies; i++) {
            iframe.contentWindow?.print()
          }

          // 清理
          setTimeout(() => {
            document.body.removeChild(iframe)
            resolve()
          }, 1000)
        }
      } catch (error) {
        reject(error)
      }
    })
  }
}
```

### 2. usePrinter Composable

**擴展現有功能**：

```typescript
export function usePrinter() {
  const printerStore = usePrinterStore()
  const printService = new PrintService()

  /**
   * 列印收據（主方法）
   */
  const printReceipt = async (order: Order): Promise<void> => {
    try {
      printerStore.status = 'printing'

      // 格式化收據內容
      const format = printerStore.getFormat()
      const content = printService.formatReceipt(order, format)

      // 根據模式列印
      if (printerStore.mode === 'browser') {
        await printService.printViaBrowser(content, printerStore.settings.copies)
      } else if (printerStore.mode === 'bluetooth') {
        // 未來實作
        await printService.printViaBluetooth(order)
      }

      // 更新狀態
      printerStore.status = 'idle'
      printerStore.lastPrintedOrder = order.orderNumber
      printerStore.removeFromPrintQueue(order.orderNumber)

    } catch (error) {
      printerStore.status = 'error'
      printerStore.errorMessage = error instanceof Error ? error.message : '列印失敗'

      // 加入列印佇列
      printerStore.addToPrintQueue(order.orderNumber)

      throw error
    }
  }

  /**
   * 批次重新列印佇列中的訂單
   */
  const printQueue = async (): Promise<void> => {
    const businessStore = useBusinessStore()
    const queue = [...printerStore.printQueue]

    for (const orderNumber of queue) {
      const order = businessStore.findOrderByNumber(orderNumber)
      if (order) {
        try {
          await printReceipt(order)
        } catch (error) {
          console.error(`列印 ${orderNumber} 失敗：`, error)
        }
      }
    }
  }

  return {
    status: computed(() => printerStore.status),
    errorMessage: computed(() => printerStore.errorMessage),
    printQueue: computed(() => printerStore.printQueue),
    printReceipt,
    printQueueOrders: printQueue,
    clearError: () => printerStore.clearError()
  }
}
```

### 3. CheckoutModal 整合

**結帳完成後自動列印**：

```typescript
// CheckoutModal.vue
const { printReceipt } = usePrinter()
const printerStore = usePrinterStore()

const completePayment = async (): Promise<void> => {
  // ... 現有的結帳邏輯 ...

  // 儲存訂單
  businessStore.addOrder(order)

  // 自動列印（如果啟用）
  if (printerStore.settings.autoPrint) {
    try {
      await printReceipt(order)
      showToast('結帳完成！收據已列印')
    } catch (error) {
      // 列印失敗不阻擋結帳
      console.error('列印失敗：', error)
      showDialog({
        title: '列印失敗',
        message: '訂單已完成結帳，但列印失敗。您可以稍後在「訂單明細」中重新列印。',
        confirmButtonText: '知道了'
      })
    }
  } else {
    showToast('結帳完成！')
  }

  // 清空購物車，關閉 Modal
  cartStore.clearCart()
  emit('close')
}
```

### 4. SettingsModal - 列印設定頁

**新增列印設定標籤頁**：

```vue
<template>
  <van-tabs v-model:active="activeTab">
    <!-- 現有標籤頁：折扣規則 -->
    <van-tab title="折扣規則">
      <!-- ... -->
    </van-tab>

    <!-- 新增標籤頁：列印設定 -->
    <van-tab title="列印設定">
      <div class="settings-section">
        <!-- 列印模式顯示 -->
        <van-cell title="列印模式" :value="printerModeText" />

        <!-- 自動列印開關 -->
        <van-cell title="結帳後自動列印">
          <template #right-icon>
            <van-switch
              v-model="printerStore.settings.autoPrint"
              @change="handleSettingChange"
            />
          </template>
        </van-cell>

        <!-- 列印份數 -->
        <van-cell title="列印份數">
          <template #value>
            <span class="setting-value">{{ printerStore.settings.copies }} 份</span>
          </template>
        </van-cell>
        <van-stepper
          v-model="printerStore.settings.copies"
          min="1"
          max="5"
          @change="handleSettingChange"
        />

        <!-- 紙張寬度 -->
        <van-cell title="紙張寬度">
          <template #right-icon>
            <van-radio-group
              v-model="printerStore.settings.paperWidth"
              direction="horizontal"
              @change="handleSettingChange"
            >
              <van-radio :name="58">58mm</van-radio>
              <van-radio :name="80">80mm</van-radio>
            </van-radio-group>
          </template>
        </van-cell>

        <!-- 測試列印 -->
        <div class="button-group">
          <van-button
            type="primary"
            block
            @touchstart="handleTestPrint"
          >
            <van-icon name="printer-o" /> 測試列印
          </van-button>
        </div>

        <!-- 列印佇列提示 -->
        <van-cell
          v-if="printerStore.printQueue.length > 0"
          title="待列印訂單"
          :value="`${printerStore.printQueue.length} 張`"
          is-link
          @click="handlePrintQueue"
        />
      </div>
    </van-tab>
  </van-tabs>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { showToast, showDialog } from 'vant'
import { usePrinterStore } from '@/stores/printer'
import { usePrinter } from '@/composables/usePrinter'

const printerStore = usePrinterStore()
const { printQueueOrders } = usePrinter()

const printerModeText = computed(() => {
  return printerStore.mode === 'browser' ? '瀏覽器列印' : '藍牙列印機'
})

const handleSettingChange = () => {
  showToast('設定已儲存')
}

const handleTestPrint = async () => {
  try {
    await printerStore.testPrint()
    showToast('測試列印成功')
  } catch (error) {
    showToast('測試列印失敗')
  }
}

const handlePrintQueue = async () => {
  showDialog({
    title: '列印待處理訂單',
    message: `有 ${printerStore.printQueue.length} 張訂單待列印，是否立即列印？`,
    showCancelButton: true,
    confirmButtonText: '立即列印',
    cancelButtonText: '稍後'
  }).then(async () => {
    try {
      await printQueueOrders()
      showToast('列印完成')
    } catch (error) {
      showToast('部分訂單列印失敗')
    }
  })
}
</script>

<style scoped>
.settings-section {
  padding: 16px;
}

.setting-value {
  color: var(--van-primary-color);
  font-weight: 500;
}

.button-group {
  margin-top: 24px;
}
</style>
```

### 5. 訂單明細 - 重新列印

**新增重新列印按鈕**：

```vue
<!-- OrderDetailItem.vue -->
<template>
  <div class="order-detail-item">
    <div class="order-header" @click="toggleExpand">
      <div class="order-info">
        <span class="order-number">{{ order.orderNumber }}</span>
        <span class="order-time">{{ formatDateTime(order.timestamp) }}</span>
      </div>
      <div class="order-actions">
        <span class="order-total">{{ formatCurrency(order.total) }}</span>
        <van-icon
          name="printer-o"
          class="print-icon"
          @click.stop="handleReprint"
        />
        <van-icon :name="expanded ? 'arrow-down' : 'arrow'" />
      </div>
    </div>

    <!-- 展開的訂單明細 -->
    <div v-show="expanded" class="order-details">
      <!-- ... 訂單明細內容 ... -->

      <div class="detail-actions">
        <van-button
          size="small"
          type="primary"
          icon="printer-o"
          @touchstart="handleReprint"
        >
          重新列印
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { showToast } from 'vant'
import { usePrinter } from '@/composables/usePrinter'
import { useVibration } from '@/composables/useVibration'
import type { Order } from '@/types'

interface Props {
  order: Order
}

const props = defineProps<Props>()
const expanded = ref(false)
const { printReceipt } = usePrinter()
const { vibrate } = useVibration()

const toggleExpand = () => {
  expanded.value = !expanded.value
}

const handleReprint = async () => {
  vibrate(10)

  try {
    await printReceipt(props.order)
    showToast('列印成功')
  } catch (error) {
    showToast('列印失敗，請稍後重試')
    console.error('重新列印失敗：', error)
  }
}
</script>

<style scoped>
.print-icon {
  margin: 0 8px;
  color: var(--van-primary-color);
  cursor: pointer;
  transition: transform 0.2s;
}

.print-icon:active {
  transform: scale(0.9);
}

.detail-actions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--van-border-color);
  text-align: right;
}
</style>
```

---

## 🚨 錯誤處理

### 錯誤處理策略

**1. 降級處理原則**

- 列印失敗**不阻擋結帳完成**
- 自動加入列印佇列
- 提供友善的錯誤提示
- 支援手動重新列印

**2. 列印佇列機制**

```typescript
// PrinterStore
interface PrinterState {
  printQueue: string[]  // 待列印的訂單編號
}

// 方法
addToPrintQueue(orderNumber: string): void {
  if (!this.printQueue.includes(orderNumber)) {
    this.printQueue.push(orderNumber)
  }
}

removeFromPrintQueue(orderNumber: string): void {
  const index = this.printQueue.indexOf(orderNumber)
  if (index > -1) {
    this.printQueue.splice(index, 1)
  }
}
```

**3. 錯誤提示**

```typescript
const handlePrintError = (error: Error, order: Order) => {
  // 1. 記錄錯誤
  console.error('列印失敗：', error)

  // 2. 加入佇列
  printerStore.addToPrintQueue(order.orderNumber)

  // 3. 顯示友善提示
  showDialog({
    title: '列印失敗',
    message: '訂單已完成結帳，但列印失敗。您可以稍後在「訂單明細」或「列印設定」中重新列印。',
    confirmButtonText: '知道了'
  })
}
```

### UI 狀態提示

**1. 購物車底部提示**

```vue
<!-- CartFooter.vue -->
<div v-if="printer.status === 'printing'" class="printing-indicator">
  <van-loading size="16px" /> 正在列印...
</div>

<div v-if="printerStore.printQueue.length > 0" class="print-queue-alert">
  <van-notice-bar
    left-icon="warning-o"
    :text="`有 ${printerStore.printQueue.length} 張單據待列印`"
    @click="goToPrintSettings"
  />
</div>
```

**2. 列印進度 Overlay**

```vue
<!-- CheckoutModal.vue -->
<van-overlay :show="printer.status === 'printing'">
  <div class="printing-overlay">
    <van-loading size="48px" vertical>正在列印收據...</van-loading>
  </div>
</van-overlay>
```

---

## ✅ 測試計劃

### 測試環境

- ✅ iPad 9 + Chrome 瀏覽器
- ✅ 桌面 Chrome（開發測試）

### 測試項目

**功能測試**：

1. ✅ 結帳後自動列印
   - 啟用自動列印，結帳後應立即彈出列印對話框
   - 關閉自動列印，結帳後不列印

2. ✅ 手動重新列印
   - 從訂單明細點擊重新列印
   - 從列印設定批次列印佇列

3. ✅ 列印份數設定
   - 設定 1-5 份，驗證列印次數正確

4. ✅ 紙張寬度切換
   - 切換 58mm/80mm，驗證格式自動調整

5. ✅ 列印失敗處理
   - 模擬列印失敗（取消列印對話框）
   - 驗證訂單加入佇列
   - 驗證錯誤提示顯示

6. ✅ 列印佇列功能
   - 驗證佇列累積
   - 驗證批次重印
   - 驗證成功後從佇列移除

7. ✅ 測試列印
   - 點擊測試列印按鈕
   - 驗證範例訂單格式

**格式驗證**：

8. ✅ 中文字元對齊
   - 品項名稱長短不一，驗證對齊正確
   - 中英混合文字對齊正確

9. ✅ 金額顯示完整
   - 原價、折扣、小計、總計
   - 品項折扣、自動折扣、手動折扣

10. ✅ 規格資訊顯示
    - 辣度、蔥蒜醬顯示
    - 飲料規格（溫度、冰塊、甜度）
    - 客製化備註

11. ✅ 折扣明細顯示
    - 自動折扣規則名稱
    - 折扣使用次數（如：x2）

**持久化測試**：

12. ✅ 設定保存
    - 修改設定後重新整理頁面
    - 驗證設定被保存

13. ✅ 佇列保存
    - 列印失敗後重新整理頁面
    - 驗證佇列仍存在

### 驗收標準

- ✅ 列印格式清晰易讀，無亂碼
- ✅ 所有訂單資訊完整顯示
- ✅ 列印失敗不影響結帳流程
- ✅ 可重新列印任何歷史訂單
- ✅ 設定和佇列可持久化保存
- ✅ 觸控操作流暢，無延遲
- ✅ 錯誤提示友善明確

---

## 📅 開發時間規劃

### Day 1-2（2 天）

**任務**：核心架構與數據層
- 建立 `PrinterStore`（Pinia store）
- 建立 `types/printer.ts`（類型定義）
- 建立 `services/PrintService.ts`（列印服務）
- 實作收據格式化邏輯
- 實作中文對齊處理

**驗收**：可以生成格式正確的收據文字

### Day 2-3（1.5 天）

**任務**：瀏覽器列印實作
- 擴展 `usePrinter.ts`
- 實作 `printViaBrowser()` 方法
- 整合到 `CheckoutModal.vue`
- 新增列印進度提示

**驗收**：結帳後可以成功列印收據

### Day 3（0.5 天）

**任務**：設定頁面 UI
- 在 `SettingsModal.vue` 新增列印設定標籤頁
- 實作自動列印開關
- 實作列印份數選擇器
- 實作紙張寬度選擇器
- 實作測試列印按鈕

**驗收**：可以修改列印設定並保存

### Day 4（1 天）

**任務**：訂單明細重新列印
- 建立 `OrderDetailItem.vue` 組件
- 新增重新列印按鈕
- 實作手動重印功能
- 新增列印圖示和交互

**驗收**：可以從訂單明細重新列印

### Day 5（1 天）

**任務**：錯誤處理與列印佇列
- 實作列印錯誤處理
- 實作列印佇列機制
- 新增佇列提示 UI
- 實作批次重印功能
- 新增錯誤友善提示

**驗收**：列印失敗時可以加入佇列並重印

### Day 6（1 天）

**任務**：測試與優化
- 完整功能測試（13 項測試）
- 格式調整與優化
- 觸控交互優化
- 性能測試與優化
- Bug 修復

**驗收**：所有測試項目通過

---

## 🎯 驗收標準

### 功能完整性

- ✅ 結帳後可以自動列印（可設定開關）
- ✅ 可以手動重新列印任何訂單
- ✅ 列印份數可設定（1-5 份）
- ✅ 紙張寬度可切換（58mm/80mm）
- ✅ 列印失敗有友善提示
- ✅ 列印佇列機制運作正常
- ✅ 測試列印功能正常

### 格式品質

- ✅ 收據格式清晰易讀
- ✅ 中文字元對齊正確
- ✅ 所有訂單資訊完整顯示
- ✅ 折扣明細清楚呈現
- ✅ 店家資訊完整

### 使用者體驗

- ✅ 觸控操作流暢無延遲
- ✅ 列印進度有視覺回饋
- ✅ 錯誤提示友善明確
- ✅ 設定介面易於理解
- ✅ 重新列印操作便捷

### 技術品質

- ✅ 代碼符合 TypeScript 標準
- ✅ 組件職責清晰
- ✅ 錯誤處理完善
- ✅ 狀態管理合理
- ✅ 設定和佇列可持久化

---

## 🔮 未來擴展（Phase 2）

### 藍牙列印機整合

**時間**：Week 7-8
**前置作業**：
1. 購買藍牙熱感式列印機（58mm/80mm）
   - 推薦型號：Goojprt、XPrinter、Epson
2. 打包成 iOS App（Capacitor）
3. 安裝 Capacitor Bluetooth LE 插件

**實作內容**：
- 藍牙設備掃描與配對
- ESC/POS 指令集實作
- 藍牙列印發送
- 列印機狀態監控
- 連線錯誤處理

**兼容性**：
- 保留瀏覽器列印功能（開發測試用）
- `PrinterStore.mode` 切換列印模式
- 同一套格式化邏輯
- 同一套錯誤處理機制

---

## 📚 參考資料

### 技術文件

- [Web Print API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/print)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [ESC/POS Protocol](https://reference.epson-biz.com/modules/ref_escpos/index.php)

### 相關代碼

- `pos/src/composables/usePrinter.ts` - 現有列印功能
- `pos/src/stores/business.ts` - 訂單儲存
- `pos/src/components/modals/CheckoutModal.vue` - 結帳流程

---

**文件版本**：1.0
**最後更新**：2026-02-15
**下一步**：調用 `writing-plans` skill 生成實作計劃
