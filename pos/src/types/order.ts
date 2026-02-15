/**
 * 訂單相關類型定義
 */

import type { CartItem } from './cart';

/**
 * 訂單品項（包含最終價格）
 */
export interface OrderItem extends CartItem {
  /** 最終價格（包含品項折扣） */
  finalPrice: number;
}

/**
 * 訂單套用的折扣明細
 */
export interface OrderDiscountDetail {
  /** 折扣規則 ID */
  ruleId: number;
  /** 折扣規則描述 */
  description: string;
  /** 折扣金額 */
  amount: number;
}

/**
 * 訂單
 */
export interface Order {
  /** 訂單編號（格式：#YYYYMMDDXXX） */
  orderNumber: string;
  /** 訂單品項列表 */
  items: OrderItem[];
  /** 小計（品項折扣後的金額） */
  subtotal: number;
  /** 品項折扣總計 */
  itemDiscountTotal: number;
  /** 自動折扣（折扣規則） */
  autoDiscount: number;
  /** 自動折扣明細 */
  discountDetails: OrderDiscountDetail[];
  /** 手動折扣 */
  manualDiscount: number;
  /** 總折扣（自動折扣 + 手動折扣，不含品項折扣） */
  totalDiscount: number;
  /** 總計（小計 - 總折扣） */
  total: number;
  /** 實付金額 */
  paidAmount: number;
  /** 找零 */
  change: number;
  /** 時間戳（ISO 8601） */
  timestamp: string;
  /** 營業日期（YYYY-MM-DD） */
  businessDate: string;
}

/**
 * 訂單摘要（用於報表）
 */
export interface OrderSummary {
  /** 訂單編號 */
  orderNumber: string;
  /** 訂單時間 */
  timestamp: string;
  /** 品項數量 */
  itemCount: number;
  /** 原價總額 */
  originalTotal: number;
  /** 總折扣 */
  totalDiscount: number;
  /** 實付金額 */
  total: number;
}
