/**
 * 震動回饋 Composable
 * 提供觸覺回饋功能（Vibration API）
 */

import { VIBRATION_MS } from '@/utils/constants'

/**
 * 使用震動回饋
 */
export function useVibration() {
  /**
   * 檢查瀏覽器是否支援 Vibration API
   */
  const isSupported = (): boolean => {
    return 'vibrate' in navigator
  }

  /**
   * 執行震動
   * @param duration 震動時間（毫秒），預設為常數定義的時間
   */
  const vibrate = (duration: number = VIBRATION_MS): void => {
    if (isSupported()) {
      try {
        navigator.vibrate(duration)
      } catch (error) {
        console.warn('震動功能執行失敗:', error)
      }
    }
  }

  /**
   * 執行震動模式（例如：[100, 50, 100] 表示震動100ms、停50ms、震動100ms）
   * @param pattern 震動模式陣列
   */
  const vibratePattern = (pattern: number[]): void => {
    if (isSupported()) {
      try {
        navigator.vibrate(pattern)
      } catch (error) {
        console.warn('震動模式執行失敗:', error)
      }
    }
  }

  /**
   * 取消震動
   */
  const cancelVibration = (): void => {
    if (isSupported()) {
      try {
        navigator.vibrate(0)
      } catch (error) {
        console.warn('取消震動失敗:', error)
      }
    }
  }

  /**
   * 輕微震動（用於按鈕點擊）
   */
  const vibrateLight = (): void => {
    vibrate(10)
  }

  /**
   * 中等震動（用於重要操作）
   */
  const vibrateMedium = (): void => {
    vibrate(20)
  }

  /**
   * 強烈震動（用於錯誤或警告）
   */
  const vibrateStrong = (): void => {
    vibrate(50)
  }

  /**
   * 成功震動（兩短一長）
   */
  const vibrateSuccess = (): void => {
    vibratePattern([10, 50, 10, 50, 30])
  }

  /**
   * 錯誤震動（長震動）
   */
  const vibrateError = (): void => {
    vibratePattern([50, 50, 50])
  }

  return {
    isSupported,
    vibrate,
    vibratePattern,
    cancelVibration,
    vibrateLight,
    vibrateMedium,
    vibrateStrong,
    vibrateSuccess,
    vibrateError
  }
}
