<!--
  菜單網格容器
  根據分類過濾並展示菜單項
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore, useConfigStore } from '@/stores'
import MenuItem from './MenuItem.vue'
import type { MenuItem as MenuItemType } from '@/types'

const cartStore = useCartStore()
const configStore = useConfigStore()

// Emits
const emit = defineEmits<{
  (e: 'item-click', itemId: number): void
}>()

// 當前選中的分類
const currentCategory = computed(() => cartStore.currentCategory)

// 根據分類過濾菜單項
const filteredItems = computed((): MenuItemType[] => {
  if (currentCategory.value === 'all') {
    return configStore.menuItems
  }
  return configStore.menuItems.filter(
    item => item.category === currentCategory.value
  )
})

// 處理菜單項點擊
const handleItemClick = (itemId: number): void => {
  emit('item-click', itemId)
}
</script>

<template>
  <div class="menu-grid">
    <MenuItem
      v-for="item in filteredItems"
      :key="item.id"
      :item="item"
      @click="handleItemClick"
    />
  </div>
</template>

<style scoped>
.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  padding: 8px;
}

/* 響應式設計 */
@media (max-width: 968px) {
  .menu-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
    padding: 4px;
  }
}

@media (max-width: 640px) {
  .menu-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
  }
}
</style>
