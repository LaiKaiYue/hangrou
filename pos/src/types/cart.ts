/**
 * 購物車相關類型定義
 */

import type { MenuItem, MenuCategory } from './menu';

/**
 * 辣度選項
 */
export type SpicyLevel = '不辣' | '微辣' | '中辣' | '大辣';

/**
 * 客製化選項（蔥蒜醬）
 */
export type CustomOption = '' | '正常' | '多' | '少' | '去';

/**
 * 飲料溫度
 */
export type DrinkTemperature = '冰' | '熱';

/**
 * 冰塊等級
 */
export type IceLevel = '正常冰' | '少冰' | '去冰';

/**
 * 甜度等級
 */
export type SugarLevel = '全糖' | '少糖' | '半糖' | '微糖' | '無糖';

/**
 * 購物車品項
 */
export interface CartItem {
  /** 品項 ID（購物車內索引用） */
  itemId: number;
  /** 菜單品項資訊 */
  menuItem: MenuItem;
  /** 數量 */
  qty: number;
  /** 辣度 */
  spicy: SpicyLevel;
  /** 蔥（onion） */
  onion: CustomOption;
  /** 蒜（garlic） */
  garlic: CustomOption;
  /** 醬（sauce） */
  sauce: CustomOption;
  /** 客製化標籤（自訂備註） */
  custom: string[];
  /** 飲料溫度（僅飲料） */
  drinkTemp?: DrinkTemperature;
  /** 冰塊等級（僅冰飲料） */
  iceLevel?: IceLevel;
  /** 甜度等級（僅飲料，啤酒除外） */
  sugarLevel?: SugarLevel;
  /** 品項折扣金額 */
  itemDiscount?: number;
}

/**
 * 購物車狀態
 */
export interface CartState {
  /** 購物車品項列表 */
  items: CartItem[];
  /** 當前選中的分類 */
  currentCategory: MenuCategory;
  /** 訂單計數器 */
  orderCount: number;
}
