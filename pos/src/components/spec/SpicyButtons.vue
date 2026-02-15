<!--
  辣度選擇按鈕組
  提供 4 個辣度選項：不辣、微辣、中辣、大辣
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSpecStore } from '@/stores'
import { useTouch } from '@/composables'
import type { SpicyLevel } from '@/types'

const specStore = useSpecStore()
const { createTouchHandlers } = useTouch()

// 辣度選項
const spicyOptions: SpicyLevel[] = ['不辣', '微辣', '中辣', '大辣']

// 當前選中的辣度
const currentSpicy = computed(() => specStore.spicy)

/**
 * 選擇辣度
 */
const selectSpicy = (level: SpicyLevel): void => {
  specStore.setSpicy(level)
}
</script>

<template>
  <div class="spicy-buttons">
    <div class="spicy-label">辣度選擇</div>
    <div class="spicy-options">
      <button
        v-for="level in spicyOptions"
        :key="level"
        :class="['spicy-btn', { active: currentSpicy === level }]"
        v-bind="createTouchHandlers(() => selectSpicy(level))"
      >
        {{ level }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.spicy-buttons {
  margin-bottom: 16px;
}

.spicy-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.spicy-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.spicy-btn {
  padding: 10px 0;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  color: var(--text-dark);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.spicy-btn.active {
  background-color: var(--primary-color);
  color: #fff;
  border-color: var(--primary-color);
}

.spicy-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .spicy-options {
    gap: 12px;
  }

  .spicy-btn {
    padding: 12px 0;
    font-size: 15px;
  }
}
</style>
