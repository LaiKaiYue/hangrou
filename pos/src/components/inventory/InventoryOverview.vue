<!--
  庫存總覽組件
  顯示所有品項的當前庫存，支援低庫存預警
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useInventoryStore, useConfigStore } from '@/stores'
import { showConfirmDialog, showToast } from 'vant'

const inventoryStore = useInventoryStore()
const configStore = useConfigStore()

// 庫存列表（含品項資訊）
const inventoryList = computed(() => {
  return inventoryStore.allInventory.map(inv => {
    const menuItem = configStore.getMenuItemById(inv.itemId)
    const isLowStock =
      inv.safeStock !== undefined && inv.currentStock < inv.safeStock

    return {
      ...inv,
      icon: menuItem?.icon || '📦',
      category: menuItem?.category || 'all',
      isLowStock
    }
  }).sort((a, b) => {
    // 低庫存品項排在前面
    if (a.isLowStock && !b.isLowStock) return -1
    if (!a.isLowStock && b.isLowStock) return 1
    return a.itemName.localeCompare(b.itemName)
  })
})

// 庫存統計
const stockStats = computed(() => {
  const total = inventoryList.value.length
  const lowStock = inventoryStore.lowStockCount
  const inStock = inventoryList.value.filter(inv => inv.currentStock > 0).length
  const outOfStock = inventoryList.value.filter(inv => inv.currentStock === 0).length

  return { total, lowStock, inStock, outOfStock }
})

// 今日已售總計
const totalDailySold = computed(() => {
  return inventoryStore.allInventory.reduce(
    (sum, inv) => sum + (inv.dailySold || 0),
    0
  )
})

// 重置今日銷售數量
async function handleResetDailySold(): Promise<void> {
  try {
    await showConfirmDialog({
      title: '確認重置',
      message: '確定要重置所有品項的今日銷售數量嗎？此操作無法復原。'
    })

    await inventoryStore.resetAllDailySold()
    showToast('今日銷售數量已重置')
  } catch {
    // 使用者取消
  }
}
</script>

<template>
  <div class="inventory-overview">
    <!-- 統計卡片 -->
    <div class="stats-cards">
      <van-cell-group inset>
        <van-cell title="總品項" :value="String(stockStats.total)" />
        <van-cell title="有庫存" :value="String(stockStats.inStock)" />
        <van-cell
          title="低庫存"
          :value="String(stockStats.lowStock)"
          :class="{ 'low-stock-warning': stockStats.lowStock > 0 }"
        />
        <van-cell
          title="無庫存"
          :value="String(stockStats.outOfStock)"
          :class="{ 'out-of-stock-warning': stockStats.outOfStock > 0 }"
        />
        <van-cell title="今日已售總計" :value="`${totalDailySold} 件`" />
      </van-cell-group>
    </div>

    <!-- 重置按鈕 -->
    <div class="reset-button">
      <van-button
        type="warning"
        size="small"
        @click="handleResetDailySold"
      >
        🔄 重置今日銷售數量
      </van-button>
    </div>

    <!-- 庫存列表 -->
    <div class="inventory-list">
      <van-cell-group inset>
        <van-cell
          v-for="inv in inventoryList"
          :key="inv.itemId"
          :title="`${inv.icon} ${inv.itemName}`"
          :class="{
            'low-stock-item': inv.isLowStock,
            'out-of-stock-item': inv.currentStock === 0
          }"
        >
          <template #label>
            <div class="item-labels">
              <span v-if="inv.safeStock">
                安全庫存：{{ inv.safeStock }} {{ inv.unit }}
              </span>
              <span v-if="inv.dailyLimit" class="daily-limit-label">
                每日限量：{{ inv.dailyLimit }} {{ inv.unit }}
              </span>
              <span v-if="inv.dailySold > 0" class="daily-sold-label">
                今日已售：{{ inv.dailySold }} {{ inv.unit }}
              </span>
            </div>
          </template>

          <template #value>
            <div class="stock-value">
              <span class="stock-amount">
                {{ inv.currentStock }} {{ inv.unit }}
              </span>
              <van-tag
                v-if="inv.isLowStock"
                type="warning"
                size="small"
              >
                低庫存
              </van-tag>
              <van-tag
                v-if="inv.currentStock === 0"
                type="danger"
                size="small"
              >
                無庫存
              </van-tag>
              <van-tag
                v-if="inv.dailyLimit && inv.dailySold >= inv.dailyLimit"
                type="danger"
                size="small"
              >
                今日限量已售完
              </van-tag>
            </div>
          </template>
        </van-cell>
      </van-cell-group>
    </div>
  </div>
</template>

<style scoped>
.inventory-overview {
  padding: 16px 0;
}

.stats-cards {
  margin-bottom: 12px;
}

.reset-button {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.low-stock-warning {
  color: #ff9800;
  font-weight: bold;
}

.out-of-stock-warning {
  color: #f44336;
  font-weight: bold;
}

.inventory-list {
  max-height: 500px;
  overflow-y: auto;
}

.item-labels {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.daily-limit-label {
  color: #1890ff;
}

.daily-sold-label {
  color: #52c41a;
  font-weight: 500;
}

.low-stock-item {
  background: #fff7e6;
}

.out-of-stock-item {
  background: #ffebee;
}

.stock-value {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stock-amount {
  font-weight: bold;
  color: #333;
}
</style>
