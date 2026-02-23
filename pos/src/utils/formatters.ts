/**
 * 格式化函數
 */

import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { CartItem, OrderItem } from '@/types';
import { ORDER_NUMBER_PREFIX } from './constants';

// 啟用 ISO 週插件
dayjs.extend(isoWeek);

/**
 * 格式化金額（新台幣）
 * @param amount 金額
 * @returns 格式化後的金額字串（例如：$1,234）
 */
export function formatCurrency(amount: number | undefined): string {
  const value = amount || 0;
  return `$${value.toLocaleString('zh-TW')}`;
}

/**
 * 格式化日期（YYYY-MM-DD）
 * @param date 日期字串或 Date 物件
 * @returns 格式化後的日期字串
 */
export function formatDate(date: string | Date): string {
  return dayjs(date).format('YYYY-MM-DD');
}

/**
 * 格式化時間（HH:mm:ss）
 * @param date 日期字串或 Date 物件
 * @returns 格式化後的時間字串
 */
export function formatTime(date: string | Date): string {
  return dayjs(date).format('HH:mm:ss');
}

/**
 * 格式化日期時間（YYYY-MM-DD HH:mm:ss）
 * @param date 日期字串或 Date 物件
 * @returns 格式化後的日期時間字串
 */
export function formatDateTime(date: string | Date): string {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
}

/**
 * 格式化日期為數字（YYYYMMDD）
 * @param date 日期字串（YYYY-MM-DD）
 * @returns 數字格式的日期（例如：20260210）
 */
export function formatDateNumber(date: string): string {
  return date.replace(/-/g, '');
}

/**
 * 生成訂單編號
 * @param businessDate 營業日期（YYYY-MM-DD）
 * @param orderCount 訂單計數
 * @returns 訂單編號（例如：#20260210001）
 */
export function formatOrderNumber(businessDate: string, orderCount: number): string {
  const dateStr = formatDateNumber(businessDate);
  const countStr = String(orderCount).padStart(3, '0');
  return `${ORDER_NUMBER_PREFIX}${dateStr}${countStr}`;
}

/**
 * 格式化規格資訊（用於購物車和訂單顯示）
 * @param item 購物車品項或訂單品項
 * @returns 格式化後的規格字串
 */
export function formatSpec(item: CartItem | OrderItem): string {
  const specs: string[] = [];

  // 辣度（只顯示非「不辣」的選項）
  if (item.spicy && item.spicy !== '不辣') {
    specs.push(item.spicy);
  }

  // 蔥蒜醬（只顯示非正常的選項）
  if (item.onion && item.onion !== '正常') {
    const label = item.onion === '多' ? '蔥多' : item.onion === '少' ?  '蔥少' : '去蔥';
    specs.push(label);
  }

  if (item.garlic && item.garlic !== '正常') {
    const label = item.garlic === '多' ? '蒜多' : item.garlic === '少' ? '蒜少' : '去蒜';
    specs.push(label);
  }

  if (item.sauce && item.sauce !== '正常') {
    const label = item.sauce === '多' ? '醬多' : item.sauce === '少' ? '醬少' : '去醬';
    specs.push(label);
  }

  // 飲料規格
  if (item.drinkTemp) {
    if (item.drinkTemp === '熱') {
      specs.push('熱');
    } else {
      // 冰飲料，顯示冰塊等級（正常冰不顯示）
      if (item.iceLevel && item.iceLevel !== '正常冰') {
        specs.push(item.iceLevel);
      }
    }

    // 甜度（全糖不顯示）
    if (item.sugarLevel && item.sugarLevel !== '全糖') {
      specs.push(item.sugarLevel);
    }
  }

  // 客製化標籤
  if (item.custom && item.custom.length > 0) {
    specs.push(...item.custom);
  }

  return specs.join('、');
}

/**
 * 格式化百分比
 * @param value 數值
 * @param total 總數
 * @returns 百分比字串（例如：25.5%）
 */
export function formatPercentage(value: number, total: number): string {
  if (total === 0) return '0%';
  const percentage = (value / total) * 100;
  return `${percentage.toFixed(1)}%`;
}

/**
 * 格式化週數（ISO 週）
 * @param date 日期字串或 Date 物件
 * @returns 週數字串（例如：2026-W07）
 */
export function formatWeek(date: string | Date): string {
  const d = dayjs(date);
  const year = d.year();
  const week = d.isoWeek();
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * 格式化月份（YYYY-MM）
 * @param date 日期字串或 Date 物件
 * @returns 月份字串（例如：2026-02）
 */
export function formatMonth(date: string | Date): string {
  return dayjs(date).format('YYYY-MM');
}

/**
 * 生成唯一 ID
 * @param prefix ID 前綴（例如：'restock'）
 * @returns 格式：prefix_timestamp_random（例如：restock_1708099200000_a3f2）
 */
export function generateId(prefix: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 6);
  return `${prefix}_${timestamp}_${random}`;
}
