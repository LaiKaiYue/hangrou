<!--
  菜單品項管理頁面
  查看、編輯、啟用/停用品項
-->
<template>
  <!-- 使用 Transition 實現滑入動畫 -->
  <Transition name="slide-right">
    <div v-if="isOpen" class="menu-management-page">
      <!-- 固定頂部導航欄 -->
      <div class="page-header">
        <!-- 自定義導航欄 -->
        <div class="custom-nav-bar">
          <!-- 左側：返回按鈕 -->
          <div class="nav-left" @click="handleClose">
            <span class="back-arrow">←</span>
            <span class="back-text">返回</span>
          </div>

          <!-- 中間：標題 -->
          <div class="nav-title">菜單品項管理</div>

          <!-- 右側：新增按鈕 -->
          <div class="nav-right">
            <button class="add-btn" @click="openAddModal">
              ➕ 新增品項
            </button>
          </div>
        </div>
      </div>

      <!-- 內容區域 -->
      <div class="page-body">
        <!-- 篩選標籤 -->
        <van-tabs v-model:active="activeTab">
          <van-tab title="啟用中" name="active">
            <MenuItemList
              :items="activeItems"
              @edit="handleEdit"
              @toggle="handleToggle"
            />
          </van-tab>

          <van-tab title="已停用" name="inactive">
            <MenuItemList
              :items="inactiveItems"
              :is-inactive="true"
              @toggle="handleToggle"
            />
          </van-tab>
        </van-tabs>
      </div>

      <!-- 新增品項 Modal -->
      <AddMenuItemModal
        v-model:show="showAddModal"
        @success="handleAddSuccess"
      />

      <!-- 編輯品項 Modal -->
      <EditMenuItemModal
        v-model:show="showEditModal"
        :item="currentEditItem"
        @success="handleEditSuccess"
      />
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { showToast } from 'vant'
import { useConfigStore, useUiStore } from '@/stores'
import { getAllMenuItems } from '@/services/database'
import AddMenuItemModal from './AddMenuItemModal.vue'
import EditMenuItemModal from './EditMenuItemModal.vue'
import MenuItemList from '@/components/menu-management/MenuItemList.vue'
import type { MenuItem } from '@/types'

const configStore = useConfigStore()
const uiStore = useUiStore()

const isOpen = computed({
  get: () => uiStore.menuManagementModalOpen,
  set: (val) => {
    if (!val) {
      uiStore.closeMenuManagementModal()
    }
  }
})

// 狀態
const activeTab = ref<string>('active')
const allItems = ref<MenuItem[]>([])
const showAddModal = ref(false)
const showEditModal = ref(false)
const currentEditItem = ref<MenuItem | null>(null)

// 啟用中的品項
const activeItems = computed(() =>
  allItems.value.filter(item => item.active)
)

// 已停用的品項
const inactiveItems = computed(() =>
  allItems.value.filter(item => !item.active)
)

// 載入所有品項（包含已停用）
async function loadAllItems(): Promise<void> {
  try {
    allItems.value = await getAllMenuItems()
  } catch (error) {
    console.error('載入品項失敗：', error)
    showToast('載入失敗')
  }
}

// 開啟新增 Modal
function openAddModal(): void {
  showAddModal.value = true
}

// 處理編輯
function handleEdit(item: MenuItem): void {
  currentEditItem.value = item
  showEditModal.value = true
}

// 處理啟用/停用
async function handleToggle(item: MenuItem): Promise<void> {
  try {
    await configStore.toggleMenuItem(item.id, !item.active)
    await loadAllItems()
    showToast(item.active ? '品項已停用' : '品項已啟用')
  } catch (error) {
    console.error('切換品項狀態失敗：', error)
    showToast('操作失敗')
  }
}

// 新增成功
function handleAddSuccess(): void {
  loadAllItems()
}

// 編輯成功
function handleEditSuccess(): void {
  loadAllItems()
}

// 關閉
function handleClose(): void {
  isOpen.value = false
}

// 監聽開啟狀態，載入資料
watch(isOpen, (newOpen) => {
  if (newOpen) {
    loadAllItems()
  }
})
</script>

<style scoped>
/* 全螢幕頁面容器 */
.menu-management-page {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  background: var(--bg-color, #f5f5f5);
  z-index: 2000;
  display: flex;
  flex-direction: column;
}

/* 固定頂部導航欄 */
.page-header {
  flex-shrink: 0;
  background: var(--primary-color, #FF6B35);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 10;
}

/* 自定義導航欄 */
.custom-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 24px;
  background: var(--primary-color, #FF6B35);
}

/* 左側返回按鈕 */
.nav-left {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  border: none;
  transition: all 0.2s;
}

.nav-left:hover {
  background: rgba(255, 255, 255, 0.3);
}

.nav-left:active {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(0.95);
}

.back-arrow {
  font-size: 20px;
  color: white;
  font-weight: bold;
  line-height: 1;
}

.back-text {
  font-size: 14px;
  color: white;
  font-weight: 500;
}

/* 中間標題 */
.nav-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: 600;
  color: white;
}

/* 右側按鈕 */
.nav-right {
  /* 佔位，防止標題偏移 */
}

.add-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.add-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.add-btn:active {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(0.95);
}

/* 內容區域 */
.page-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* Tab 內容不要額外 padding */
:deep(.van-tabs__content) {
  padding: 0;
}

/* 右側滑入動畫 */
.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s ease;
}

.slide-right-enter-from {
  transform: translateX(100%);
}

.slide-right-leave-to {
  transform: translateX(100%);
}

.slide-right-enter-to {
  transform: translateX(0);
}
</style>
