/**
 * 列印服務
 * 負責格式化訂單為列印文字
 */

import type { Order, OrderItem } from '@/types/order'
import type { PrintFormat } from '@/types/printer'
import { formatCurrency, formatDateTime, formatSpec } from '@/utils/formatters'

/**
 * 列印服務類別
 */
export class PrintService {
  /**
   * 分隔線常數
   */
  private static readonly SEPARATOR_FULL = '========================================' // 40 個 '='
  private static readonly SEPARATOR_LIGHT = '----------------------------------------' // 40 個 '-'

  /**
   * 欄位寬度常數
   */
  private static readonly QTY_WIDTH = 4          // 數量欄位寬度
  private static readonly PRICE_RATIO = 0.2      // 單價欄位佔 20%
  private static readonly SUBTOTAL_RATIO = 0.25  // 小計欄位佔 25%
  private static readonly LABEL_RATIO = 0.4      // 標籤欄位佔 40%
  private static readonly COLUMN_SPACING = 2     // 欄位間距
  private static readonly MIN_NAME_WIDTH = 10    // 品項名稱最小寬度

  /**
   * 列印超時常數（毫秒）
   */
  private static readonly PRINT_TIMEOUT = 30000  // 30秒超時
  /**
   * 計算欄位寬度
   */
  private calculateColumnWidths(totalWidth: number) {
    const qtyWidth = PrintService.QTY_WIDTH
    const priceWidth = Math.floor(totalWidth * PrintService.PRICE_RATIO)
    const subtotalWidth = Math.floor(totalWidth * PrintService.SUBTOTAL_RATIO)
    const nameWidth = Math.max(
      PrintService.MIN_NAME_WIDTH,
      totalWidth - qtyWidth - priceWidth - subtotalWidth - PrintService.COLUMN_SPACING
    )
    return { nameWidth, qtyWidth, priceWidth, subtotalWidth }
  }

  /**
   * 計算中文字串顯示寬度
   * 全形字元（中文）= 2 字元寬度
   * 半形字元（英數）= 1 字元寬度
   */
  private getDisplayWidth(text: string): number {
    let width = 0
    for (const char of text) {
      // 中文、全形符號計 2，其他計 1
      width += char.match(/[\u4e00-\u9fa5\uff00-\uffff]/) ? 2 : 1
    }
    return width
  }

  /**
   * 中文對齊填充
   */
  private padChinese(
    text: string,
    targetWidth: number,
    align: 'left' | 'right' = 'left'
  ): string {
    const currentWidth = this.getDisplayWidth(text)
    const padding = ' '.repeat(Math.max(0, targetWidth - currentWidth))
    return align === 'left' ? text + padding : padding + text
  }

  /**
   * 文字居中
   */
  private centerText(text: string, width: number): string {
    const textWidth = this.getDisplayWidth(text)
    const leftPadding = Math.floor((width - textWidth) / 2)
    const rightPadding = width - textWidth - leftPadding
    return ' '.repeat(leftPadding) + text + ' '.repeat(rightPadding)
  }

  /**
   * 格式化訂單為列印文字
   */
  formatReceipt(order: Order, format: PrintFormat): string {
    const lines: string[] = []

    // 店名區塊
    lines.push(PrintService.SEPARATOR_FULL)
    lines.push(this.centerText(format.storeName, format.width))
    lines.push(PrintService.SEPARATOR_FULL)
    lines.push('')

    // 訂單資訊區塊
    lines.push(`訂單編號：${order.orderNumber}`)
    lines.push(`日期時間：${formatDateTime(order.timestamp)}`)
    lines.push(PrintService.SEPARATOR_LIGHT)
    lines.push('')

    // 品項明細區塊
    lines.push(this.formatItemsHeader(format))
    lines.push(PrintService.SEPARATOR_LIGHT)

    order.items.forEach(item => {
      lines.push(...this.formatItem(item, format))
    })

    lines.push(PrintService.SEPARATOR_LIGHT)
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
    lines.push(PrintService.SEPARATOR_FULL)
    lines.push('')
    lines.push('')

    return lines.join('\n')
  }

  /**
   * 格式化品項表頭
   */
  private formatItemsHeader(format: PrintFormat): string {
    // 使用統一的欄位寬度計算
    const { nameWidth, qtyWidth, priceWidth, subtotalWidth } = this.calculateColumnWidths(format.width)

    const name = this.padChinese('品項', nameWidth, 'left')
    const qty = this.padChinese('數量', qtyWidth, 'left')
    const price = this.padChinese('單價', priceWidth, 'right')
    const subtotal = this.padChinese('小計', subtotalWidth, 'right')

    return `${name}${qty} ${price} ${subtotal}`
  }

  /**
   * 格式化單個品項
   */
  private formatItem(item: OrderItem, format: PrintFormat): string[] {
    const lines: string[] = []

    // 使用統一的欄位寬度計算
    const { nameWidth, qtyWidth, priceWidth, subtotalWidth } = this.calculateColumnWidths(format.width)

    // 品項主行
    const name = this.padChinese(item.menuItem.name, nameWidth, 'left')
    const qty = this.padChinese(`x${item.qty}`, qtyWidth, 'left')
    const price = this.padChinese(formatCurrency(item.menuItem.price), priceWidth, 'right')
    const subtotal = this.padChinese(formatCurrency(item.finalPrice * item.qty), subtotalWidth, 'right')

    lines.push(`${name}${qty} ${price} ${subtotal}`)

    // 規格資訊（如果有）
    if (format.showSpecs) {
      const spec = formatSpec(item)
      if (spec) {
        lines.push(`  (${spec})`)
      }
    }

    // 品項折扣（如果有）
    if (format.showItemDiscount && item.itemDiscount && item.itemDiscount > 0) {
      lines.push(`  品項折扣：-${formatCurrency(item.itemDiscount)}`)
    }

    return lines
  }

  /**
   * 格式化金額統計
   */
  private formatTotals(order: Order, format: PrintFormat): string[] {
    const lines: string[] = []
    const labelWidth = Math.floor(format.width * PrintService.LABEL_RATIO)
    const valueWidth = format.width - labelWidth

    // 原價總額（如果顯示）
    if (format.showOriginalPrice) {
      const originalTotal = order.subtotal + order.itemDiscountTotal
      const label = this.padChinese('原價總額：', labelWidth, 'left')
      const value = this.padChinese(formatCurrency(originalTotal), valueWidth, 'right')
      lines.push(label + value)
    }

    // 品項折扣（如果有）
    if (format.showItemDiscount && order.itemDiscountTotal > 0) {
      const label = this.padChinese('品項折扣：', labelWidth, 'left')
      const value = this.padChinese(`-${formatCurrency(order.itemDiscountTotal)}`, valueWidth, 'right')
      lines.push(label + value)
    }

    // 小計
    const subtotalLabel = this.padChinese('小計：', labelWidth, 'left')
    const subtotalValue = this.padChinese(formatCurrency(order.subtotal), valueWidth, 'right')
    lines.push(subtotalLabel + subtotalValue)

    // 自動折扣（如果有）
    if (order.autoDiscount > 0) {
      const label = this.padChinese('自動折扣：', labelWidth, 'left')
      const value = this.padChinese(`-${formatCurrency(order.autoDiscount)}`, valueWidth, 'right')
      lines.push(label + value)

      // 折扣明細（如果顯示）
      if (format.showDiscountDetails && order.discountDetails && order.discountDetails.length > 0) {
        order.discountDetails.forEach(detail => {
          lines.push(`  ${detail.description}`)
        })
      }
    }

    // 手動折扣（如果有）
    if (order.manualDiscount > 0) {
      const label = this.padChinese('手動折扣：', labelWidth, 'left')
      const value = this.padChinese(`-${formatCurrency(order.manualDiscount)}`, valueWidth, 'right')
      lines.push(label + value)
    }

    // 總折扣（如果有）
    if (order.totalDiscount > 0) {
      const label = this.padChinese('總折扣：', labelWidth, 'left')
      const value = this.padChinese(`-${formatCurrency(order.totalDiscount)}`, valueWidth, 'right')
      lines.push(label + value)
    }

    lines.push(PrintService.SEPARATOR_FULL)

    // 應付金額
    const totalLabel = this.padChinese('應付金額：', labelWidth, 'left')
    const totalValue = this.padChinese(formatCurrency(order.total), valueWidth, 'right')
    lines.push(totalLabel + totalValue)

    // 實付金額
    const paidLabel = this.padChinese('實付金額：', labelWidth, 'left')
    const paidValue = this.padChinese(formatCurrency(order.paidAmount), valueWidth, 'right')
    lines.push(paidLabel + paidValue)

    // 找零
    const changeLabel = this.padChinese('找零：', labelWidth, 'left')
    const changeValue = this.padChinese(formatCurrency(order.change), valueWidth, 'right')
    lines.push(changeLabel + changeValue)

    lines.push(PrintService.SEPARATOR_FULL)

    return lines
  }

  /**
   * 透過瀏覽器列印
   */
  async printViaBrowser(content: string, copies: number): Promise<void> {
    return new Promise((resolve, reject) => {
      let iframe: HTMLIFrameElement | null = null
      let timeoutId: number | null = null

      // 清理函數
      const cleanup = () => {
        if (timeoutId !== null) {
          clearTimeout(timeoutId)
          timeoutId = null
        }
        if (iframe && document.body.contains(iframe)) {
          document.body.removeChild(iframe)
          iframe = null
        }
      }

      try {
        // 創建隱藏的 iframe
        iframe = document.createElement('iframe')
        iframe.style.display = 'none'
        document.body.appendChild(iframe)

        // 設定超時機制
        timeoutId = window.setTimeout(() => {
          cleanup()
          reject(new Error('列印超時'))
        }, PrintService.PRINT_TIMEOUT)

        // 寫入 HTML
        const doc = iframe.contentWindow?.document
        if (!doc) {
          throw new Error('無法創建列印文件')
        }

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
          // 清除超時計時器
          if (timeoutId !== null) {
            clearTimeout(timeoutId)
            timeoutId = null
          }

          // 執行列印（支援多份）
          setTimeout(() => {
            if (iframe?.contentWindow) {
              for (let i = 0; i < copies; i++) {
                iframe.contentWindow.print()
              }

              // 清理
              setTimeout(() => {
                cleanup()
                resolve()
              }, 1000)
            } else {
              cleanup()
              reject(new Error('無法存取列印視窗'))
            }
          }, 100)
        }

        // 處理載入錯誤
        iframe.onerror = () => {
          cleanup()
          reject(new Error('列印內容載入失敗'))
        }
      } catch (error) {
        cleanup()
        reject(error)
      }
    })
  }
}

// 導出單例
export const printService = new PrintService()
