/**
 * 菜單相關類型定義
 */

/**
 * 菜單分類
 */
export type MenuCategory = 'beef' | 'pork' | 'chicken' | 'vegetable' | 'skewer' | 'drink' | 'all';

/**
 * 菜單品項
 */
export interface MenuItem {
  /** 品項 ID */
  id: number;
  /** 品項名稱 */
  name: string;
  /** 分類 */
  category: MenuCategory;
  /** 價格（新台幣） */
  price: number;
  /** 圖示（emoji） */
  icon: string;
  /** 描述 */
  desc: string;
  /** 是否啟用（動態菜單管理用） */
  active: boolean;
  /** 排序順序（動態菜單管理用） */
  sortOrder?: number;
  /** 建立時間（動態菜單管理用） */
  createdAt: string;
  /** 更新時間（動態菜單管理用） */
  updatedAt: string;
}

/**
 * 分類名稱映射
 */
export interface CategoryNames {
  all: string;
  beef: string;
  pork: string;
  chicken: string;
  vegetable: string;
  skewer: string;
  drink: string;
}

/**
 * 分類統計資訊
 */
export interface CategorySales {
  beef: number;
  pork: number;
  chicken: number;
  vegetable: number;
  skewer: number;
  drink: number;
}
