/**
 * 計算函數
 */

import type { CartItem, DiscountRule } from '@/types';

/**
 * 計算單一品項原價總金額（未扣除品項折扣）
 * @param item 購物車品項
 * @returns 原價總金額
 */
export function calculateItemOriginalTotal(item: CartItem): number {
  return item.menuItem.price * item.qty;
}

/**
 * 計算單一品項品項折扣後金額
 * @param item 購物車品項
 * @returns 品項折扣後金額
 */
export function calculateItemTotal(item: CartItem): number {
  const originalTotal = calculateItemOriginalTotal(item);
  const itemDiscount = item.itemDiscount || 0;
  return Math.max(0, originalTotal - itemDiscount);
}

/**
 * 計算購物車原價總金額（未扣除任何折扣）
 * @param items 購物車品項列表
 * @returns 原價總金額
 */
export function calculateCartOriginalTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + calculateItemOriginalTotal(item), 0);
}

/**
 * 計算購物車品項折扣總額
 * @param items 購物車品項列表
 * @returns 品項折扣總額
 */
export function calculateItemDiscountTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + (item.itemDiscount || 0), 0);
}

/**
 * 計算購物車小計（扣除品項折扣後的金額）
 * @param items 購物車品項列表
 * @returns 小計
 */
export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + calculateItemTotal(item), 0);
}

/**
 * 計算購物車品項總數量
 * @param items 購物車品項列表
 * @returns 品項總數量
 */
export function calculateCartItemCount(items: CartItem[]): number {
  return items.reduce((count, item) => count + item.qty, 0);
}

/**
 * 計算自動折扣（根據折扣規則）
 * @param items 購物車品項列表
 * @param rules 折扣規則列表
 * @returns 自動折扣金額
 */
export function calculateAutoDiscount(items: CartItem[], rules: DiscountRule[]): number {
  let totalDiscount = 0;

  for (const rule of rules) {
    let qualifiedQty = 0;

    if (rule.type === 'item') {
      // 單一品項折扣
      qualifiedQty = items
        .filter(item => item.itemId === rule.itemId)
        .reduce((sum, item) => sum + item.qty, 0);
    } else if (rule.type === 'category') {
      // 分類折扣
      qualifiedQty = items
        .filter(item => item.menuItem.category === rule.category)
        .reduce((sum, item) => sum + item.qty, 0);
    } else if (rule.type === 'total') {
      // 總數量折扣
      qualifiedQty = calculateCartItemCount(items);
    } else if (rule.type === 'price' && rule.priceThreshold) {
      // 依價格折扣：計算符合價格門檻的品項數量
      qualifiedQty = items
        .filter(item => item.menuItem.price === rule.priceThreshold)
        .reduce((sum, item) => sum + item.qty, 0);
    }

    // 計算符合條件的次數並累加折扣
    if (qualifiedQty >= rule.quantity) {
      const times = Math.floor(qualifiedQty / rule.quantity);
      totalDiscount += times * rule.discountAmount;
    }
  }

  return totalDiscount;
}

/**
 * 計算最終總計（小計 - 自動折扣 - 手動折扣）
 * @param subtotal 小計（品項折扣後）
 * @param autoDiscount 自動折扣
 * @param manualDiscount 手動折扣
 * @returns 最終總計
 */
export function calculateFinalTotal(
  subtotal: number,
  autoDiscount: number,
  manualDiscount: number
): number {
  return Math.max(0, subtotal - autoDiscount - manualDiscount);
}

/**
 * 計算找零
 * @param paidAmount 實付金額
 * @param total 應付總額
 * @returns 找零金額
 */
export function calculateChange(paidAmount: number, total: number): number {
  return Math.max(0, paidAmount - total);
}

/**
 * 計算利潤（原價 -  所有折扣）
 * @param originalTotal 原價總額
 * @param totalDiscount 總折扣（品項折扣 + 自動折扣 + 手動折扣）
 * @returns 利潤
 */
export function calculateProfit(originalTotal: number, totalDiscount: number): number {
  return Math.max(0, originalTotal - totalDiscount);
}

/**
 * 計算折扣百分比
 * @param discount 折扣金額
 * @param originalTotal 原價總額
 * @returns 折扣百分比（0-100）
 */
export function calculateDiscountPercentage(discount: number, originalTotal: number): number {
  if (originalTotal === 0) return 0;
  return (discount / originalTotal) * 100;
}

/**
 * 計算平均客單價
 * @param totalRevenue 總營業額
 * @param orderCount 訂單數量
 * @returns 平均客單價
 */
export function calculateAverageOrderValue(totalRevenue: number, orderCount: number): number {
  if (orderCount === 0) return 0;
  return totalRevenue / orderCount;
}

/**
 * 計算成長率
 * @param current 當前值
 * @param previous 前期值
 * @returns 成長率百分比（可為負）
 */
export function calculateGrowthRate(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return ((current - previous) / previous) * 100;
}
