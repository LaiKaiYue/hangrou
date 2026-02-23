<!--
  菜單品項列表組件
  顯示品項卡片，支援編輯和啟用/停用
-->
<template>
  <div class="menu-item-list">
    <van-empty
      v-if="items.length === 0"
      :description="isInactive ? '無已停用品項' : '無品項資料'"
    />

    <div v-else class="item-grid">
      <div
        v-for="item in items"
        :key="item.id"
        class="item-card"
        :class="{ 'inactive': isInactive }"
      >
        <!-- 品項資訊 -->
        <div class="item-header">
          <span class="item-icon">{{ item.icon }}</span>
          <div class="item-info">
            <h4 class="item-name">{{ item.name }}</h4>
            <p class="item-desc">{{ item.desc }}</p>
          </div>
        </div>

        <div class="item-details">
          <div class="detail-row">
            <span class="label">分類：</span>
            <span class="value">{{ getCategoryName(item.category) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">價格：</span>
            <span class="value price">NT$ {{ item.price }}</span>
          </div>
          <div class="detail-row">
            <span class="label">ID：</span>
            <span class="value">#{{ item.id }}</span>
          </div>
        </div>

        <!-- 操作按鈕 -->
        <div class="item-actions">
          <van-button
            v-if="!isInactive"
            size="small"
            type="primary"
            plain
            @click="$emit('edit', item)"
          >
            ✏️ 編輯
          </van-button>

          <van-button
            size="small"
            :type="isInactive ? 'success' : 'warning'"
            plain
            @click="$emit('toggle', item)"
          >
            {{ isInactive ? '✓ 啟用' : '✕ 停用' }}
          </van-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useConfigStore } from '@/stores'
import type { MenuItem } from '@/types'

interface Props {
  items: MenuItem[]
  isInactive?: boolean
}

defineProps<Props>()

defineEmits<{
  (e: 'edit', item: MenuItem): void
  (e: 'toggle', item: MenuItem): void
}>()

const configStore = useConfigStore()

// 取得分類名稱
function getCategoryName(category: string): string {
  const names: Record<string, string> = {
    beef: '🐂 牛肉',
    pork: '🐖 豬肉',
    chicken: '🐔 雞肉',
    vegetable: '🥬 蔬菜',
    skewer: '🍢 串燒',
    drink: '🍺 飲料'
  }
  return names[category] || category
}
</script>

<style scoped>
.menu-item-list {
  padding: 16px;
  min-height: 400px;
}

.item-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.item-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.item-card.inactive {
  opacity: 0.6;
  filter: grayscale(100%);
}

.item-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.item-icon {
  font-size: 48px;
}

.item-info {
  flex: 1;
}

.item-name {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.item-desc {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.item-details {
  margin-bottom: 12px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 14px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.label {
  color: #666;
}

.value {
  color: #333;
  font-weight: 500;
}

.value.price {
  color: var(--primary-color);
  font-weight: bold;
  font-size: 16px;
}

.item-actions {
  display: flex;
  gap: 8px;
}

.item-actions button {
  flex: 1;
}
</style>
