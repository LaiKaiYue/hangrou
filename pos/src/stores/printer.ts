/**
 * 列印機設定 Store
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  PrinterMode,
  PrinterSettings,
  PrinterStatus,
  BluetoothPrinterInfo,
  PrintFormat,
  PaperWidth
} from '@/types/printer'

export const usePrinterStore = defineStore('printer', () => {
  /**
   * 列印模式
   */
  const mode = ref<PrinterMode>('browser')

  /**
   * 列印設定
   */
  const settings = ref<PrinterSettings>({
    autoPrint: true,      // 預設開啟自動列印
    copies: 1,            // 預設列印 1 份
    paperWidth: 58        // 預設 58mm
  })

  /**
   * 藍牙列印機資訊（未來使用）
   */
  const bluetoothPrinter = ref<BluetoothPrinterInfo>({
    name: null,
    address: null,
    connected: false
  })

  /**
   * 列印狀態
   */
  const status = ref<PrinterStatus>('idle')

  /**
   * 錯誤訊息
   */
  const errorMessage = ref<string | null>(null)

  /**
   * 最後列印的訂單編號
   */
  const lastPrintedOrder = ref<string | null>(null)

  /**
   * 列印佇列（失敗時暫存）
   */
  const printQueue = ref<string[]>([])

  /**
   * 獲取列印格式配置
   */
  const getFormat = computed((): PrintFormat => {
    const width = settings.value.paperWidth === 58 ? 32 : 48

    return {
      storeName: '夯肉 HANGROU',
      storeAddress: '台中市北屯區致富路/致富一街',
      storePhone: '0963-261-613',
      storeHours: '週一、三、五、六、日 17:00～23:00',
      width,
      fontSize: 'normal',
      showOriginalPrice: true,
      showItemDiscount: true,
      showSpecs: true,
      showDiscountDetails: true
    }
  })

  /**
   * 設置列印模式
   */
  function setMode(newMode: PrinterMode): void {
    mode.value = newMode
  }

  /**
   * 更新列印設定
   */
  function updateSettings(newSettings: Partial<PrinterSettings>): void {
    settings.value = { ...settings.value, ...newSettings }
  }

  /**
   * 設定自動列印
   */
  function setAutoPrint(enabled: boolean): void {
    settings.value.autoPrint = enabled
  }

  /**
   * 設定列印份數
   */
  function setCopies(copies: number): void {
    // 限制在 1-5 份之間
    settings.value.copies = Math.max(1, Math.min(5, copies))
  }

  /**
   * 設定紙張寬度
   */
  function setPaperWidth(width: PaperWidth): void {
    settings.value.paperWidth = width
  }

  /**
   * 設置列印狀態
   */
  function setStatus(newStatus: PrinterStatus): void {
    status.value = newStatus
  }

  /**
   * 設置錯誤訊息
   */
  function setError(message: string): void {
    errorMessage.value = message
    status.value = 'error'
  }

  /**
   * 清除錯誤訊息
   */
  function clearError(): void {
    errorMessage.value = null
    if (status.value === 'error') {
      status.value = 'idle'
    }
  }

  /**
   * 加入列印佇列
   */
  function addToPrintQueue(orderNumber: string): void {
    if (!printQueue.value.includes(orderNumber)) {
      printQueue.value.push(orderNumber)
    }
  }

  /**
   * 從列印佇列移除
   */
  function removeFromPrintQueue(orderNumber: string): void {
    const index = printQueue.value.indexOf(orderNumber)
    if (index > -1) {
      printQueue.value.splice(index, 1)
    }
  }

  /**
   * 清空列印佇列
   */
  function clearPrintQueue(): void {
    printQueue.value = []
  }

  /**
   * 設置最後列印的訂單
   */
  function setLastPrintedOrder(orderNumber: string): void {
    lastPrintedOrder.value = orderNumber
  }

  return {
    // State
    mode,
    settings,
    bluetoothPrinter,
    status,
    errorMessage,
    lastPrintedOrder,
    printQueue,

    // Getters
    getFormat,

    // Actions
    setMode,
    updateSettings,
    setAutoPrint,
    setCopies,
    setPaperWidth,
    setStatus,
    setError,
    clearError,
    addToPrintQueue,
    removeFromPrintQueue,
    clearPrintQueue,
    setLastPrintedOrder
  }
}, {
  persist: {
    key: 'hangrou-pos-printer',
    paths: ['mode', 'settings', 'printQueue']  // 持久化設定和佇列
  }
})
