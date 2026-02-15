/**
 * 常數定義
 */

import type { SpicyLevel, CustomOption, DrinkTemperature, IceLevel, SugarLevel } from '@/types';

// ===== 觸控優化常數 =====

/** 觸控移動閾值（像素），超過此閾值視為滾動 */
export const TOUCH_THRESHOLD = 10;

/** 震動時間（毫秒） */
export const VIBRATION_MS = 10;

/** 快速連點時間閾值（毫秒） */
export const QUICK_TAP_MS = 800;

// ===== 規格選項 =====

/** 辣度選項 */
export const SPICY_LEVELS: SpicyLevel[] = ['不辣', '微辣', '中辣', '大辣'];

/** 客製化選項（蔥蒜醬） */
export const CUSTOM_OPTIONS: CustomOption[] = ['', '正常', '多', '少', '去'];

/** 飲料溫度選項 */
export const DRINK_TEMPERATURES: DrinkTemperature[] = ['冰', '熱'];

/** 冰塊等級選項 */
export const ICE_LEVELS: IceLevel[] = ['正常冰', '少冰', '去冰'];

/** 甜度等級選項 */
export const SUGAR_LEVELS: SugarLevel[] = ['全糖', '少糖', '半糖', '微糖', '無糖'];

// ===== 營業時段 =====

/** 營業開始時間（小時） */
export const BUSINESS_START_HOUR = 17;

/** 營業結束時間（小時） */
export const BUSINESS_END_HOUR = 23;

/** 營業時段（17-23時） */
export const BUSINESS_HOURS = ['17', '18', '19', '20', '21', '22', '23'] as const;

// ===== LocalStorage 鍵名 =====

/** 應用狀態儲存鍵名 */
export const STORAGE_KEY_APP_STATE = 'hangrou_pos_state';

/** 訂單歷史儲存鍵名 */
export const STORAGE_KEY_ORDERS = 'hangrou_pos_orders';

/** 營業日儲存鍵名 */
export const STORAGE_KEY_BUSINESS_DATE = 'hangrou_pos_business_date';

/** 日統計儲存鍵名前綴 */
export const STORAGE_KEY_DAILY_STATS_PREFIX = 'hangrou_pos_daily_';

// ===== 快速金額按鈕 =====

/** 快速金額選項（新台幣） */
export const QUICK_AMOUNTS = [100, 500, 1000] as const;

/** 快速折扣金額選項（新台幣） */
export const QUICK_DISCOUNT_AMOUNTS = [10, 20, 50] as const;

// ===== 訂單編號格式 =====

/** 訂單編號前綴 */
export const ORDER_NUMBER_PREFIX = '#';

/** 訂單編號長度（不含前綴） */
export const ORDER_NUMBER_LENGTH = 11;

// ===== 報表相關 =====

/** 熱銷商品顯示數量 */
export const TOP_SELLING_ITEMS_COUNT = 10;

/** 日期格式（YYYY-MM-DD） */
export const DATE_FORMAT = 'YYYY-MM-DD';

/** 時間格式（HH:mm:ss） */
export const TIME_FORMAT = 'HH:mm:ss';

/** 日期時間格式（YYYY-MM-DD HH:mm:ss） */
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

// ===== 分類名稱 =====

/** 預設分類名稱 */
export const DEFAULT_CATEGORY_NAMES = {
  all: '全部',
  beef: '牛肉',
  pork: '豬肉',
  chicken: '雞肉',
  vegetable: '蔬菜',
  skewer: '串燒',
  drink: '飲品'
} as const;

// ===== 折扣類型名稱 =====

/** 折扣類型資訊 */
export const DISCOUNT_TYPE_INFO = {
  item: { name: '單一品項', desc: '指定單一商品達到數量後折扣' },
  category: { name: '分類折扣', desc: '同分類商品總數達到數量後折扣' },
  total: { name: '總數量', desc: '購物車總數達到數量後折扣' }
} as const;
