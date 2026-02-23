<!--
  庫存管理 Modal
  主入口 - 包含庫存總覽、進貨管理、盤點標籤頁
-->
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useUiStore, useInventoryStore } from '@/stores'
import { showToast } from 'vant'
import BaseModal from '@/components/common/BaseModal.vue'
import InventoryOverview from '@/components/inventory/InventoryOverview.vue'
import RestockForm from '@/components/inventory/RestockForm.vue'
import RestockHistory from '@/components/inventory/RestockHistory.vue'
import InitialStockModal from '@/components/inventory/InitialStockModal.vue'
import StocktakeModal from '@/components/inventory/StocktakeModal.vue'

const uiStore = useUiStore()
const inventoryStore = useInventoryStore()

// Modal 開啟狀態
const isOpen = computed(() => uiStore.inventoryModalOpen)

// 初始庫存設定 Modal 開啟狀態
const showInitialStockModal = ref<boolean>(false)

// 盤點 Modal 開啟狀態
const showStocktakeModal = ref<boolean>(false)

// 活動標籤頁
const activeTab = ref(0)

// 關閉 Modal
const closeModal = (): void => {
  uiStore.closeInventoryModal()
  activeTab.value = 0
}

// 進貨成功後切換到庫存總覽
const handleRestockSuccess = (): void => {
  activeTab.value = 0 // 切換到庫存總覽標籤頁
}

// 初始庫存設定成功
const handleInitialStockSuccess = (): void => {
  showInitialStockModal.value = false
}

// 開啟盤點 Modal
const openStocktakeModal = (): void => {
  showStocktakeModal.value = true
}

// 盤點成功
const handleStocktakeSuccess = (): void => {
  showToast('盤點完成，庫存已更新')
  // 重新載入庫存總覽（Pinia 會自動反應）
}

// 監聽 Modal 開啟，檢查是否需要初始化庫存
watch(isOpen, (newOpen) => {
  if (newOpen && !inventoryStore.isInitialized) {
    // 首次開啟且未初始化，顯示初始庫存設定 Modal
    showInitialStockModal.value = true
  }
})
</script>

<template>
  <BaseModal
    :show="isOpen"
    :max-height="'90vh'"
    title="庫存管理"
    @close="closeModal"
  >
    <div class="inventory-modal">
      <!-- 低庫存提示 -->
      <div v-if="inventoryStore.hasLowStock" class="low-stock-alert">
        <div class="alert-header">
          ⚠️ 有 {{ inventoryStore.lowStockCount }} 個品項庫存不足
        </div>
        <div class="alert-items">
          <span
            v-for="item in inventoryStore.lowStockItems.slice(0, 3)"
            :key="item.itemId"
            class="alert-item"
          >
            {{ item.itemName }}（剩 {{ item.currentStock }} {{ item.unit }}）
          </span>
          <span v-if="inventoryStore.lowStockCount > 3" class="alert-more">
            等 {{ inventoryStore.lowStockCount }} 項
          </span>
        </div>
      </div>

      <!-- 標籤頁 -->
      <van-tabs v-model:active="activeTab">
        <!-- Tab 1: 庫存總覽 -->
        <van-tab title="庫存總覽">
          <InventoryOverview />
        </van-tab>

        <!-- Tab 2: 進貨管理 -->
        <van-tab title="進貨管理">
          <RestockForm @success="handleRestockSuccess" />
        </van-tab>

        <!-- Tab 3: 進貨歷史 -->
        <van-tab title="進貨歷史">
          <RestockHistory />
        </van-tab>

        <!-- Tab 4: 盤點 -->
        <van-tab title="盤點">
          <div class="stocktake-tab">
            <van-button type="primary" size="large" @click="openStocktakeModal">
              🔍 開始盤點
            </van-button>
            <p class="tip">盤點所有品項的實際庫存數量</p>
          </div>
        </van-tab>
      </van-tabs>
    </div>

    <!-- 初始庫存設定 Modal -->
    <InitialStockModal
      :show="showInitialStockModal"
      @close="showInitialStockModal = false"
      @success="handleInitialStockSuccess"
    />

    <!-- 盤點 Modal -->
    <StocktakeModal
      v-model:show="showStocktakeModal"
      @success="handleStocktakeSuccess"
    />
  </BaseModal>
</template>

<style scoped>
.inventory-modal {
  min-height: 400px;
}

.low-stock-alert {
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-left: 4px solid #ff9800;
  padding: 12px 16px;
  margin: 16px;
  border-radius: 8px;
}

.alert-header {
  color: #ad6800;
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 8px;
}

.alert-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
}

.alert-item {
  background: #ffefd5;
  padding: 4px 8px;
  border-radius: 4px;
  color: #8b6914;
}

.alert-more {
  color: #ad6800;
  font-weight: bold;
}

:deep(.van-tabs__content) {
  padding: 0;
}

.stocktake-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px 20px;
}

.tip {
  font-size: 14px;
  color: #666;
  margin: 0;
}
</style>
