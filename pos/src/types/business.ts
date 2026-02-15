/**
 * 營業統計相關類型定義
 */

import type { Order } from './order';
import type { CategorySales } from './menu';

/**
 * 品項銷售資訊
 */
export interface ItemSalesInfo {
  /** 品項名稱 */
  name: string;
  /** 銷售數量 */
  qty: number;
  /** 營業額 */
  revenue: number;
}

/**
 * 品項銷售記錄（用於報表）
 */
export interface ItemSalesRecord {
  [itemId: number]: ItemSalesInfo;
}

/**
 * 時段數據（營業時段：17-23時）
 */
export interface HourlyData {
  '17': number;
  '18': number;
  '19': number;
  '20': number;
  '21': number;
  '22': number;
  '23': number;
}

/**
 * 日統計
 */
export interface DailyStats {
  /** 日期（YYYY-MM-DD） */
  date: string;
  /** 總營業額（原價） */
  totalRevenue: number;
  /** 總折扣金額 */
  totalDiscount: number;
  /** 訂單數量 */
  orderCount: number;
  /** 訂單列表 */
  orders: Order[];
  /** 時段銷售數據 */
  hourlyData: HourlyData;
  /** 品項銷售統計 */
  itemSales: ItemSalesRecord;
  /** 分類銷售統計 */
  categorySales: CategorySales;
}

/**
 * 日摘要（用於週/月統計）
 */
export interface DailySummary {
  /** 日期 */
  date: string;
  /** 營業額 */
  revenue: number;
  /** 訂單數 */
  orderCount: number;
}

/**
 * 週統計
 */
export interface WeeklyStats {
  /** 每日數據 */
  dailyData: DailySummary[];
  /** 總營業額 */
  totalRevenue: number;
  /** 總訂單數 */
  totalOrders: number;
  /** 上週營業額 */
  prevWeekRevenue: number;
  /** 上週訂單數 */
  prevWeekOrders: number;
}

/**
 * 月統計
 */
export interface MonthlyStats {
  /** 每日數據 */
  dailyData: DailySummary[];
  /** 總營業額 */
  totalRevenue: number;
  /** 總訂單數 */
  totalOrders: number;
  /** 上月營業額 */
  prevMonthRevenue: number;
  /** 上月訂單數 */
  prevMonthOrders: number;
}

/**
 * 營業狀態
 */
export interface BusinessState {
  /** 營業日期（YYYY-MM-DD） */
  businessDate: string;
  /** 日統計 */
  dailyStats: DailyStats;
  /** 週統計 */
  weeklyStats: WeeklyStats;
  /** 月統計 */
  monthlyStats: MonthlyStats;
}

/**
 * 熱銷商品排行
 */
export interface TopSellingItem {
  /** 排名 */
  rank: number;
  /** 品項名稱 */
  name: string;
  /** 銷售數量 */
  qty: number;
  /** 營業額 */
  revenue: number;
}
