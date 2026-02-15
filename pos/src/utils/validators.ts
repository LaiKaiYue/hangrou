/**
 * 驗證函數
 */

import { ORDER_NUMBER_PREFIX, ORDER_NUMBER_LENGTH } from './constants';

/**
 * 驗證金額輸入（僅允許數字）
 * @param amount 金額字串
 * @returns 是否有效
 */
export function isValidAmount(amount: string): boolean {
  if (amount === '') return true; // 空字串允許（使用者尚未輸入）
  return /^\d+$/.test(amount);
}

/**
 * 驗證數量（必須為正整數）
 * @param qty 數量
 * @returns 是否有效
 */
export function isValidQuantity(qty: number): boolean {
  return Number.isInteger(qty) && qty > 0;
}

/**
 * 驗證折扣金額（不超過總額）
 * @param discount 折扣金額
 * @param total 總額
 * @returns 是否有效
 */
export function isValidDiscount(discount: number, total: number): boolean {
  return discount >= 0 && discount <= total;
}

/**
 * 驗證日期格式（YYYY-MM-DD）
 * @param dateStr 日期字串
 * @returns 是否有效
 */
export function isValidDate(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;

  const date = new Date(dateStr);
  return date instanceof Date && !isNaN(date.getTime());
}

/**
 * 驗證訂單編號格式（#YYYYMMDDXXX）
 * @param orderNumber 訂單編號
 * @returns 是否有效
 */
export function isValidOrderNumber(orderNumber: string): boolean {
  if (!orderNumber.startsWith(ORDER_NUMBER_PREFIX)) return false;
  const numberPart = orderNumber.slice(ORDER_NUMBER_PREFIX.length);
  if (numberPart.length !== ORDER_NUMBER_LENGTH) return false;
  return /^\d+$/.test(numberPart);
}

/**
 * 驗證電話號碼（台灣手機號碼格式）
 * @param phone 電話號碼
 * @returns 是否有效
 */
export function isValidPhone(phone: string): boolean {
  // 台灣手機號碼：09XX-XXX-XXX 或 09XXXXXXXX
  const regex = /^09\d{8}$/;
  return regex.test(phone.replace(/[-\s]/g, ''));
}

/**
 * 驗證金額範圍
 * @param amount 金額
 * @param min 最小值（預設 0）
 * @param max 最大值（預設 Infinity）
 * @returns 是否有效
 */
export function isValidAmountRange(amount: number, min: number = 0, max: number = Infinity): boolean {
  return amount >= min && amount <= max;
}

/**
 * 驗證時段（營業時間：17-23）
 * @param hour 小時（0-23）
 * @returns 是否在營業時段內
 */
export function isBusinessHour(hour: number): boolean {
  return hour >= 17 && hour <= 23;
}

/**
 * 驗證購物車是否為空
 * @param itemCount 品項數量
 * @returns 是否為空
 */
export function isCartEmpty(itemCount: number): boolean {
  return itemCount === 0;
}

/**
 * 驗證折扣規則數量門檻
 * @param quantity 數量門檻
 * @returns 是否有效
 */
export function isValidDiscountQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

/**
 * 驗證折扣規則金額
 * @param discountAmount 折扣金額
 * @returns 是否有效
 */
export function isValidDiscountAmount(discountAmount: number): boolean {
  return discountAmount > 0;
}
