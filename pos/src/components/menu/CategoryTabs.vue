<!--
  分類標籤栏
  顯示菜單分類並支援切換
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore, useConfigStore } from '@/stores'
import { useTouch } from '@/composables'
import type { MenuCategory } from '@/types'

const cartStore = useCartStore()
const configStore = useConfigStore()

// 當前選中的分類
const currentCategory = computed({
  get: () => cartStore.currentCategory,
  set: (value: MenuCategory) => cartStore.setCategory(value)
})

// 分類列表
const categories: Array<{ id: MenuCategory; name: string }> = [
  { id: 'all', name: '全部' },
  { id: 'beef', name: configStore.categoryNames.beef },
  { id: 'pork', name: configStore.categoryNames.pork },
  { id: 'chicken', name: configStore.categoryNames.chicken },
  { id: 'vegetable', name: configStore.categoryNames.vegetable },
  { id: 'skewer', name: configStore.categoryNames.skewer },
  { id: 'drink', name: configStore.categoryNames.drink }
]

// 切換分類
const selectCategory = (categoryId: MenuCategory): void => {
  currentCategory.value = categoryId
}

// 觸控優化
const { createTouchHandlers } = useTouch({
  enableVibration: true,
  enableVisualFeedback: true
})
</script>

<template>
  <nav class="category-tabs">
    <button
      v-for="category in categories"
      :key="category.id"
      class="category-tab"
      :class="{ active: currentCategory === category.id }"
      v-bind="createTouchHandlers(() => selectCategory(category.id))"
    >
      {{ category.name }}
    </button>
  </nav>
</template>

<style scoped>
.category-tabs {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background-color: white;
  border-radius: 12px 12px 0 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
  overflow-x: auto;
}

.category-tab {
  padding: 10px 20px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.category-tab:hover {
  background-color: #e8e8e8;
}

.category-tab.active {
  background-color: var(--primary-color, #ff6b35);
  color: white;
  font-weight: bold;
}

.category-tab.pressed {
  transform: scale(0.95);
}

/* 滾動條樣式 */
.category-tabs::-webkit-scrollbar {
  height: 4px;
}

.category-tabs::-webkit-scrollbar-track {
  background: transparent;
}

.category-tabs::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 2px;
}

/* 響應式設計 */
@media (max-width: 968px) {
  .category-tabs {
    padding: 8px 12px;
    gap: 6px;
  }

  .category-tab {
    padding: 8px 16px;
    font-size: 14px;
  }
}
</style>
