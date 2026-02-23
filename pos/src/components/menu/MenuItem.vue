<!--
  單個菜單項卡片
  顯示菜品資訊並支援點擊選擇
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useTouch } from '@/composables'
import { useInventoryStore } from '@/stores'
import { showToast } from 'vant'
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

// 庫存狀態
const inventoryStore = useInventoryStore()

// 取得庫存資訊
const inventory = computed(() =>
  inventoryStore.getInventoryByItemId(props.item.id)
)

const currentStock = computed(() => inventory.value?.currentStock ?? 0)
const unit = computed(() => inventory.value?.unit ?? '')

// 時間範圍可用性檢查
const isAvailable = computed(() => {
  if (!inventory.value) return true // 未啟用庫存管理，視為可用
  const { availableFrom, availableTo } = inventory.value
  if (!availableFrom && !availableTo) return true // 未設定時間範圍

  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

  // 開始日期檢查
  if (availableFrom && today < availableFrom) return false

  // 結束日期檢查
  if (availableTo && today > availableTo) return false

  return true
})

// 售罄判斷（兩種情況）
const isSoldOut = computed(() => {
  if (!inventory.value) return false

  // 情況 1：實際庫存為 0
  if (inventory.value.currentStock === 0) return true

  // 情況 2：今日限量已售完
  if (
    inventory.value.dailyLimit !== undefined &&
    inventory.value.dailySold >= inventory.value.dailyLimit
  ) {
    return true
  }

  return false
})

// 售罄原因
const soldOutReason = computed(() => {
  if (!inventory.value) return '已售完'
  if (inventory.value.currentStock === 0) return '已售完'
  if (
    inventory.value.dailyLimit !== undefined &&
    inventory.value.dailySold >= inventory.value.dailyLimit
  ) {
    return '今日限量已售完'
  }
  return '已售完'
})

// 低庫存判斷（正常庫存、低於安全庫存、未售罄）
const isLowStock = computed(() => {
  if (!inventory.value || !inventory.value.safeStock) return false
  return (
    inventory.value.currentStock > 0 &&
    inventory.value.currentStock < inventory.value.safeStock &&
    !isSoldOut.value
  )
})

// 向後兼容：保留舊的 isOutOfStock
const isOutOfStock = computed(() => isSoldOut.value)

// 點擊處理
const handleClick = (): void => {
  // 檢查時間範圍可用性
  if (!isAvailable.value) {
    showToast('該品項尚未開放或已過期')
    return
  }

  // 檢查售罄狀態
  if (isSoldOut.value) {
    showToast(soldOutReason.value)
    return
  }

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
    :class="{
      'out-of-stock': isSoldOut || !isAvailable,
      'low-stock': isLowStock
    }"
    v-bind="createTouchHandlers(handleClick)"
  >
    <div class="item-icon">{{ item.icon }}</div>
    <div class="item-info">
      <h3 class="item-name">{{ item.name }}</h3>
      <p class="item-desc">{{item.desc }}</p>
      <div class="item-footer">
        <span class="item-price">NT$ {{ item.price }}</span>
      </div>
    </div>

    <!-- 庫存狀態徽章 -->
    <!-- 不可用（時間範圍外） -->
    <div v-if="!isAvailable" class="stock-badge unavailable">
      尚未開放
    </div>
    <!-- 售罄 -->
    <div v-else-if="isSoldOut" class="stock-badge sold-out">
      {{ soldOutReason }}
    </div>
    <!-- 低庫存 -->
    <div v-else-if="isLowStock" class="stock-badge low-stock">
      剩餘 {{ currentStock }} {{ unit }}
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

/* 缺貨樣式 */
.out-of-stock {
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(100%);
}

/* 庫存徽章 */
.stock-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
  z-index: 1;
}

.sold-out {
  background: #ff4d4f;
  color: white;
}

.unavailable {
  background: #d9d9d9;
  color: #666;
}

.low-stock {
  background: #faad14;
  color: white;
}

/* 確保容器有相對定位 */
.menu-item {
  position: relative;
}
</style>
