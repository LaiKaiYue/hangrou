<!--
  通用 Modal 容器組件
  提供遮罩層、標題欄、內容區、底部按鈕區
-->
<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'

// Props
interface Props {
  /** Modal 是否顯示 */
  show: boolean
  /** Modal 標題 */
  title: string
  /** 是否顯示關閉按鈕 */
  showClose?: boolean
  /** 是否點擊遮罩層關閉 */
  closeOnMaskClick?: boolean
  /** 是否按 ESC 關閉 */
  closeOnEsc?: boolean
  /** Modal 寬度 */
  width?: string
  /** Modal 最大高度 */
  maxHeight?: string
}

const props = withDefaults(defineProps<Props>(), {
  showClose: true,
  closeOnMaskClick: true,
  closeOnEsc: true,
  width: '600px',
  maxHeight: '90vh'
})

// Emits
const emit = defineEmits<{
  (e: 'close'): void
}>()

// 關閉 Modal
const closeModal = (): void => {
  emit('close')
}

// 遮罩層點擊
const handleMaskClick = (event: MouseEvent): void => {
  if (props.closeOnMaskClick && event.target === event.currentTarget) {
    closeModal()
  }
}

// ESC 鍵關閉
const handleEscKey = (event: KeyboardEvent): void => {
  if (props.closeOnEsc && event.key === 'Escape' && props.show) {
    closeModal()
  }
}

// 監聽 show 變化，控制 body 滾動
watch(() => props.show, (newShow) => {
  if (newShow) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

// 掛載時添加鍵盤事件
onMounted(() => {
  document.addEventListener('keydown', handleEscKey)
})

// 卸載時移除鍵盤事件和恢復 body 滾動
onUnmounted(() => {
  document.removeEventListener('keydown', handleEscKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="show" class="modal-mask" @click="handleMaskClick">
        <Transition name="modal-slide">
          <div v-if="show" class="modal-wrapper" :style="{ width, maxHeight }">
            <!-- Modal 容器 -->
            <div class="modal-container">
              <!-- Header -->
              <div class="modal-header">
                <h2 class="modal-title">{{ title }}</h2>
                <button
                  v-if="showClose"
                  class="modal-close-btn"
                  @click="closeModal"
                  title="關閉"
                >
                  ✕
                </button>
              </div>

              <!-- Body (可滾動) -->
              <div class="modal-body">
                <slot></slot>
              </div>

              <!-- Footer (可選) -->
              <div v-if="$slots.footer" class="modal-footer">
                <slot name="footer"></slot>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 遮罩層 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 20px;
}

/* Modal 容器 */
.modal-wrapper {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  max-width: 95vw;
  overflow: hidden;
  /* 確保高度限制生效 */
  max-height: inherit;
}

.modal-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 100%;
  overflow: hidden;
}

/* Header */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 2px solid #f0f0f0;
  flex-shrink: 0;
  background-color: white;
}

.modal-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.modal-close-btn {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s;
  padding: 0;
  line-height: 1;
}

.modal-close-btn:hover {
  background-color: #f5f5f5;
  color: #666;
}

.modal-close-btn:active {
  transform: scale(0.95);
}

/* Body (可滾動) */
.modal-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px;
  min-height: 0; /* 確保 flexbox 子元素可以縮小 */
}

.modal-body::-webkit-scrollbar {
  width: 8px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #aaa;
}

/* Footer */
.modal-footer {
  padding: 16px 24px;
  border-top: 2px solid #f0f0f0;
  flex-shrink: 0;
  background-color: white;
}

/* 動畫 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-slide-enter-active {
  transition: all 0.3s ease;
}

.modal-slide-leave-active {
  transition: all 0.25s ease;
}

.modal-slide-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

.modal-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

/* 響應式設計 */
@media (max-width: 768px) {
  .modal-mask {
    padding: 10px;
  }

  .modal-wrapper {
    width: 100% !important;
    max-width: 100%;
  }

  .modal-header {
    padding: 16px 20px;
  }

  .modal-title {
    font-size: 18px;
  }

  .modal-body {
    padding: 20px;
  }

  .modal-footer {
    padding: 12px 20px;
  }
}
</style>
