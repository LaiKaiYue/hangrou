<!--
  主頁面布局
  包含頂部導航、分類標籤、菜單網格和購物車側邊欄
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useBusinessStore, useUiStore, useSpecStore, useConfigStore, useInventoryStore } from '@/stores'
import CategoryTabs from '@/components/menu/CategoryTabs.vue'
import MenuGrid from '@/components/menu/MenuGrid.vue'
import CartSidebar from '@/components/cart/CartSidebar.vue'
import SpecModal from '@/components/modals/SpecModal.vue'
import CheckoutModal from '@/components/modals/CheckoutModal.vue'
import ReportsModal from '@/components/modals/ReportsModal.vue'
import SettingsModal from '@/components/modals/SettingsModal.vue'
import InventoryModal from '@/components/modals/InventoryModal.vue'
import MenuManagementModal from '@/components/modals/MenuManagementModal.vue'
import AddMenuItemModal from '@/components/modals/AddMenuItemModal.vue'

const businessStore = useBusinessStore()
const uiStore = useUiStore()
const specStore = useSpecStore()
const configStore = useConfigStore()
const inventoryStore = useInventoryStore()

// 當前營業日期
const businessDate = computed(() => businessStore.businessDate)

// 打開設定彈窗
const openSettings = (): void => {
  uiStore.openSettingsModal()
}

// 打開報表彈窗
const openReports = (): void => {
  uiStore.openReportModal()
}

// 打開庫存管理彈窗
const openInventory = (): void => {
  uiStore.openInventoryModal()
}

// 打開菜單管理彈窗
const openMenuManagement = (): void => {
  uiStore.openMenuManagementModal()
}

// 打開快速新增品項彈窗
const openAddMenuItem = (): void => {
  uiStore.openAddMenuItemModal()
}

// 新增品項成功後重新載入菜單
const handleAddSuccess = async (): Promise<void> => {
  await configStore.loadMenuItems()
}

// 處理菜單項點擊
const handleMenuItemClick = (itemId: number): void => {
  // 查找菜單項
  const menuItem = configStore.getMenuItemById(itemId)
  if (!menuItem) {
    console.error('找不到菜單項:', itemId)
    return
  }

  // 重置規格並設定當前品項
  specStore.resetSpec()
  specStore.setCurrentItem(menuItem)

  // 打開規格選擇彈窗
  uiStore.openSpecModal()
}
</script>

<template>
  <div class="main-view">
    <!-- 頂部導航 -->
    <header class="main-header">
      <div class="header-left">
        <h1 class="brand-name">夯肉 HANGROU</h1>
        <span class="business-date">營業日期：{{ businessDate }}</span>
      </div>
      <div class="header-right">
        <van-badge
          :content="inventoryStore.lowStockCount"
          :show-zero="false"
          :max="99"
          color="#ff9800"
        >
          <button class="header-btn" @click="openInventory">📦 庫存</button>
        </van-badge>
        <button class="header-btn" @click="openMenuManagement">📋 菜單</button>
        <button class="header-btn" @click="openAddMenuItem">➕ 新增</button>
        <button class="header-btn" @click="openSettings">⚙️ 設定</button>
        <button class="header-btn" @click="openReports">📊 報表</button>
      </div>
    </header>

    <!-- 分類標籤 -->
    <CategoryTabs />

    <!-- 主要內容區域 -->
    <main class="main-content">
      <!-- 菜單網格 (70%) -->
      <div class="menu-section">
        <MenuGrid @item-click="handleMenuItemClick" />
      </div>

      <!-- 購物車側邊欄 (30%) -->
      <div class="cart-section">
        <CartSidebar />
      </div>
    </main>

    <!-- 規格選擇 Modal -->
    <SpecModal />

    <!-- 結帳 Modal -->
    <CheckoutModal />

    <!-- 報表 Modal -->
    <ReportsModal />

    <!-- 設定 Modal -->
    <SettingsModal />

    <!-- 庫存管理 Modal -->
    <InventoryModal />

    <!-- 菜單管理 Modal -->
    <MenuManagementModal />

    <!-- 快速新增品項 Modal -->
    <AddMenuItemModal
      v-model:show="uiStore.addMenuItemModalOpen"
      @success="handleAddSuccess"
    />
  </div>
</template>

<style scoped>
.main-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: var(--bg-color, #f5f5f5);
  overflow: hidden;
}

/* 頂部導航 */
.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: var(--primary-color, #ff6b35);
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.brand-name {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}

.business-date {
  font-size: 14px;
  opacity: 0.9;
}

.header-right {
  display: flex;
  gap: 12px;
}

.header-btn {
  padding: 8px 16px;
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.header-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.header-btn:active {
  transform: scale(0.95);
}

/* 主要內容區域 */
.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  gap: 16px;
  padding: 16px;
}

.menu-section {
  flex: 0 0 70%;
  overflow-y: auto;
  background-color: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.cart-section {
  flex: 0 0 30%;
  overflow: hidden;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 滾動條樣式 */
.menu-section::-webkit-scrollbar {
  width: 8px;
}

.menu-section::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.menu-section::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.menu-section::-webkit-scrollbar-thumb:hover {
  background: #aaa;
}

/* 響應式設計 */
@media (max-width: 968px) {
  .main-content {
    flex-direction: column;
  }

  .menu-section,
  .cart-section {
    flex: 1;
  }

  .header-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .brand-name {
    font-size: 20px;
  }

  .business-date {
    font-size: 12px;
  }
}
</style>
