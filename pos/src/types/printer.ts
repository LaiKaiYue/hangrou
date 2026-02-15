/**
 * 列印相關類型定義
 */

/**
 * 列印模式
 */
export type PrinterMode = 'browser' | 'bluetooth'

/**
 * 列印機狀態
 */
export type PrinterStatus = 'idle' | 'printing' | 'error'

/**
 * 紙張寬度（mm）
 */
export type PaperWidth = 58 | 80

/**
 * 列印設定
 */
export interface PrinterSettings {
  autoPrint: boolean        // 結帳後自動列印
  copies: number            // 列印份數（1-5）
  paperWidth: PaperWidth    // 紙張寬度（mm）
}

/**
 * 藍牙列印機資訊（未來使用）
 */
export interface BluetoothPrinterInfo {
  name: string | null
  address: string | null
  connected: boolean
}

/**
 * PrinterStore 狀態
 */
export interface PrinterState {
  mode: PrinterMode
  settings: PrinterSettings
  bluetoothPrinter: BluetoothPrinterInfo
  status: PrinterStatus
  errorMessage: string | null
  lastPrintedOrder: string | null  // 訂單編號
  printQueue: string[]              // 待列印的訂單編號
}

/**
 * 列印格式配置
 */
export interface PrintFormat {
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

/**
 * 列印錯誤類型
 */
export enum PrintErrorType {
  BROWSER_BLOCKED = 'browser_blocked',    // 瀏覽器阻擋彈窗
  USER_CANCELLED = 'user_cancelled',      // 用戶取消列印
  PRINTER_UNAVAILABLE = 'unavailable',    // 找不到印表機
  UNKNOWN = 'unknown'                      // 未知錯誤
}

/**
 * 列印錯誤訊息對應
 */
export const PRINT_ERROR_MESSAGES: Record<PrintErrorType, string> = {
  [PrintErrorType.BROWSER_BLOCKED]: '瀏覽器阻擋列印視窗，請允許彈窗後重試',
  [PrintErrorType.USER_CANCELLED]: '已取消列印',
  [PrintErrorType.PRINTER_UNAVAILABLE]: '找不到可用的印表機',
  [PrintErrorType.UNKNOWN]: '列印失敗，請稍後重試'
}
