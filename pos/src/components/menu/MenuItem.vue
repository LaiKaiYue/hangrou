<!--
  單個菜單項卡片
  顯示菜品資訊並支援點擊選擇
-->
<script setup lang="ts">
import { useTouch } from '@/composables'
import type { MenuItem } from '@/types'

// Props
interface Props {
  item: MenuItem
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  (e: 'click', itemId: number): void
}>()

// 點擊處理
const handleClick = (): void => {
  emit('click', props.item.id)
}

// 觸控優化
const { createTouchHandlers } = useTouch({
  enableVibration: true,
  enableVisualFeedback: true
})
</script>

<template>
  <div
    class="menu-item"
    v-bind="createTouchHandlers(handleClick)"
  >
    <div class="item-icon">{{ item.icon }}</div>
    <div class="item-info">
      <h3 class="item-name">{{ item.name }}</h3>
      <p class="item-desc">{{ item.desc }}</p>
      <div class="item-footer">
        <span class="item-price">NT$ {{ item.price }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background-color: white;
  border: 2px solid #f0f0f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.menu-item:hover {
  border-color: var(--primary-color, #ff6b35);
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.15);
  transform: translateY(-2px);
}

.menu-item.pressed {
  transform: scale(0.95) translateY(0);
}

.item-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.item-info {
  width: 100%;
  text-align: center;
}

.item-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin: 0 0 4px 0;
}

.item-desc {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  min-height: 20px;
}

.item-footer {
  display: flex;
  justify-content: center;
  align-items: center;
}

.item-price {
  font-size: 20px;
  font-weight: bold;
  color: var(--primary-color, #ff6b35);
}

/* 響應式設計 */
@media (max-width: 968px) {
  .menu-item {
    padding: 12px;
  }

  .item-icon {
    font-size: 40px;
  }

  .item-name {
    font-size: 16px;
  }

  .item-desc {
    font-size: 13px;
  }

  .item-price {
    font-size: 18px;
  }
}
</style>
