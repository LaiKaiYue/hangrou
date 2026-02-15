/**
 * 觸控優化 Composable
 * 提供零延遲觸控響應、觸覺回饋、視覺回饋
 */

import { ref, onUnmounted } from 'vue'
import { TOUCH_THRESHOLD, QUICK_TAP_MS } from '@/utils/constants'
import { useVibration } from './useVibration'

/**
 * 觸控處理選項
 */
interface TouchOptions {
  /** 是否啟用觸覺回饋（震動） */
  enableVibration?: boolean
  /** 是否啟用視覺回饋（pressed class） */
  enableVisualFeedback?: boolean
  /** 觸控移動閾值（像素），超過此閾值視為滾動 */
  moveThreshold?: number
  /** 快速連點時間閾值（毫秒） */
  tapThreshold?: number
}

/**
 * 觸控資訊
 */
interface TouchInfo {
  startX: number
  startY: number
  startTime: number
  isMoved: boolean
}

/**
 * 使用觸控優化
 */
export function useTouch(options: TouchOptions = {}) {
  const {
    enableVibration = true,
    enableVisualFeedback = true,
    moveThreshold = TOUCH_THRESHOLD,
    tapThreshold = QUICK_TAP_MS
  } = options

  const { vibrate } = useVibration()

  // 觸控資訊
  const touchInfo = ref<TouchInfo | null>(null)

  // 當前按下的元素
  const pressedElement = ref<HTMLElement | null>(null)

  /**
   * 處理觸控開始
   */
  function handleTouchStart(event: TouchEvent, callback?: () => void): void {
    const touch = event.touches[0]

    // 記錄觸控資訊
    touchInfo.value = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      isMoved: false
    }

    // 視覺回饋
    if (enableVisualFeedback && event.currentTarget instanceof HTMLElement) {
      pressedElement.value = event.currentTarget
      pressedElement.value.classList.add('pressed')
    }

    // 執行回調
    if (callback) {
      callback()
    }
  }

  /**
   * 處理觸控移動
   */
  function handleTouchMove(event: TouchEvent): void {
    if (!touchInfo.value) return

    const touch = event.touches[0]
    const deltaX = Math.abs(touch.clientX - touchInfo.value.startX)
    const deltaY = Math.abs(touch.clientY - touchInfo.value.startY)

    // 判斷是否移動超過閾值
    if (deltaX > moveThreshold || deltaY > moveThreshold) {
      touchInfo.value.isMoved = true

      // 移除視覺回饋
      if (pressedElement.value) {
        pressedElement.value.classList.remove('pressed')
        pressedElement.value = null
      }
    }
  }

  /**
   * 處理觸控結束
   */
  function handleTouchEnd(_event: TouchEvent, callback?: () => void): void {
    if (!touchInfo.value) return

    const touchDuration = Date.now() - touchInfo.value.startTime

    // 移除視覺回饋
    if (pressedElement.value) {
      pressedElement.value.classList.remove('pressed')
      pressedElement.value = null
    }

    // 判斷是否為有效點擊（未移動且在時間閾值內）
    if (!touchInfo.value.isMoved && touchDuration < tapThreshold) {
      // 觸覺回饋
      if (enableVibration) {
        vibrate()
      }

      // 執行回調
      if (callback) {
        callback()
      }
    }

    // 清除觸控資訊
    touchInfo.value = null
  }

  /**
   * 處理觸控取消
   */
  function handleTouchCancel(): void {
    // 移除視覺回饋
    if (pressedElement.value) {
      pressedElement.value.classList.remove('pressed')
      pressedElement.value = null
    }

    // 清除觸控資訊
    touchInfo.value = null
  }

  /**
   * 綁定觸控事件到元素
   */
  function bindTouchEvents(
    element: HTMLElement,
    onTap: () => void
  ): () => void {
    const onTouchStart = (e: TouchEvent) => handleTouchStart(e)
    const onTouchMove = (e: TouchEvent) => handleTouchMove(e)
    const onTouchEnd = (e: TouchEvent) => handleTouchEnd(e, onTap)
    const onTouchCancel = () => handleTouchCancel()

    element.addEventListener('touchstart', onTouchStart, { passive: true })
    element.addEventListener('touchmove', onTouchMove, { passive: true })
    element.addEventListener('touchend', onTouchEnd)
    element.addEventListener('touchcancel', onTouchCancel)

    // 返回清理函數
    return () => {
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchmove', onTouchMove)
      element.removeEventListener('touchend', onTouchEnd)
      element.removeEventListener('touchcancel', onTouchCancel)
    }
  }

  /**
   * 創建觸控處理器（用於 Vue 模板）
   * 同時支援觸控和滑鼠點擊
   */
  function createTouchHandlers(onTap: () => void) {
    return {
      onTouchstart: (e: TouchEvent) => handleTouchStart(e),
      onTouchmove: (e: TouchEvent) => handleTouchMove(e),
      onTouchend: (e: TouchEvent) => handleTouchEnd(e, onTap),
      onTouchcancel: () => handleTouchCancel(),
      // 桌面瀏覽器滑鼠點擊後備方案
      onClick: (e: MouseEvent) => {
        // 如果是觸控設備，touchend 會處理，不需要重複執行
        if (touchInfo.value) return

        // 視覺回饋
        if (enableVisualFeedback && e.currentTarget instanceof HTMLElement) {
          const element = e.currentTarget as HTMLElement
          element.classList.add('pressed')
          setTimeout(() => element.classList.remove('pressed'), 100)
        }

        // 觸覺回饋
        if (enableVibration) {
          vibrate()
        }

        // 執行回調
        onTap()
      }
    }
  }

  // 組件卸載時清理
  onUnmounted(() => {
    if (pressedElement.value) {
      pressedElement.value.classList.remove('pressed')
      pressedElement.value = null
    }
    touchInfo.value = null
  })

  return {
    touchInfo,
    pressedElement,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
    bindTouchEvents,
    createTouchHandlers
  }
}
