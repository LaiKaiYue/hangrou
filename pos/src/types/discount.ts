/**
 * 折扣相關類型定義
 */

import type { MenuCategory } from './menu';

/**
 * 折扣類型
 */
export type DiscountType = 'item' | 'category' | 'total' | 'price';

/**
 * 折扣類型資訊
 */
export interface DiscountTypeInfo {
  /** 類型名稱 */
  name: string;
  /** 類型描述 */
  desc: string;
}

/**
 * 折扣規則
 */
export interface DiscountRule {
  /** 規則 ID */
  id: number;
  /** 折扣類型 */
  type: DiscountType;
  /** 品項 ID（單一品項折扣時使用） */
  itemId?: number;
  /** 品項名稱（單一品項折扣時使用） */
  itemName?: string;
  /** 分類（分類折扣時使用） */
  category?: MenuCategory;
  /** 價格門檻（依價格折扣時使用） */
  priceThreshold?: number;
  /** 數量門檻 */
  quantity: number;
  /** 折扣金額 */
  discountAmount: number;
}

/**
 * 折扣狀態
 */
export interface DiscountState {
  /** 當前手動折扣金額 */
  current: number;
  /** 折扣原因 */
  reason: string;
  /** 折扣規則列表 */
  rules: DiscountRule[];
  /** 正在編輯的規則 ID */
  editingId: number | null;
}

/**
 * 折扣類型映射
 */
export interface DiscountTypes {
  item: DiscountTypeInfo;
  category: DiscountTypeInfo;
  total: DiscountTypeInfo;
}

/**
 * 折扣明細（用於報表）
 */
export interface DiscountDetail {
  /** 規則 ID */
  ruleId: number;
  /** 規則名稱 */
  ruleName: string;
  /** 使用次數 */
  usageCount: number;
  /** 總折扣金額 */
  totalAmount: number;
}
