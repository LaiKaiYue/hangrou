/**
 * UI 狀態 Store
 * 管理 UI 相關的臨時狀態（Modal 開關、編輯索引等）
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  // ===== Modal 狀態 =====

  /**
   * 規格選擇 Modal 是否開啟
   */
  const specModalOpen = ref<boolean>(false)

  /**
   * 結帳 Modal 是否開啟
   */
  const checkoutModalOpen = ref<boolean>(false)

  /**
   * 報表 Modal 是否開啟
   */
  const reportModalOpen = ref<boolean>(false)

  /**
   * 設定 Modal 是否開啟
   */
  const settingsModalOpen = ref<boolean>(false)

  /**
   * 訂單明細 Modal 是否開啟
   */
  const orderDetailModalOpen = ref<boolean>(false)

  /**
   * 折扣設定 Modal 是否開啟
   */
  const discountModalOpen = ref<boolean>(false)

  /**
   * 庫存管理 Modal 是否開啟
   */
  const inventoryModalOpen = ref<boolean>(false)

  /**
   * 菜單管理 Modal 是否開啟
   */
  const menuManagementModalOpen = ref<boolean>(false)

  /**
   * 新增品項 Modal 是否開啟（快速新增）
   */
  const addMenuItemModalOpen = ref<boolean>(false)

  // ===== 編輯狀態 =====

  /**
   * 當前編輯的購物車品項索引（-1 表示無）
   */
  const currentEditIndex = ref<number>(-1)

  /**
   * 購物車是否需要更新（用於觸發動畫）
   */
  const cartNeedsUpdate = ref<boolean>(false)

  /**
   * 購物車更新動畫幀 ID（用於 requestAnimationFrame）
   */
  const pendingCartUpdateFrame = ref<number | null>(null)

  // ===== Loading 狀態 =====

  /**
   * 是否正在載入
   */
  const loading = ref<boolean>(false)

  /**
   * 載入訊息
   */
  const loadingMessage = ref<string>('')

  // ===== Actions =====

  /**
   * 開啟規格選擇 Modal
   */
  function openSpecModal(): void {
    specModalOpen.value = true
  }

  /**
   * 關閉規格選擇 Modal
   */
  function closeSpecModal(): void {
    specModalOpen.value = false
  }

  /**
   * 開啟結帳 Modal
   */
  function openCheckoutModal(): void {
    checkoutModalOpen.value = true
  }

  /**
   * 關閉結帳 Modal
   */
  function closeCheckoutModal(): void {
    checkoutModalOpen.value = false
  }

  /**
   * 開啟報表 Modal
   */
  function openReportModal(): void {
    reportModalOpen.value = true
  }

  /**
   * 關閉報表 Modal
   */
  function closeReportModal(): void {
    reportModalOpen.value = false
  }

  /**
   * 開啟設定 Modal
   */
  function openSettingsModal(): void {
    settingsModalOpen.value = true
  }

  /**
   * 關閉設定 Modal
   */
  function closeSettingsModal(): void {
    settingsModalOpen.value = false
  }

  /**
   * 開啟訂單明細 Modal
   */
  function openOrderDetailModal(): void {
    orderDetailModalOpen.value = true
  }

  /**
   * 關閉訂單明細 Modal
   */
  function closeOrderDetailModal(): void {
    orderDetailModalOpen.value = false
  }

  /**
   * 開啟折扣設定 Modal
   */
  function openDiscountModal(): void {
    discountModalOpen.value = true
  }

  /**
   * 關閉折扣設定 Modal
   */
  function closeDiscountModal(): void {
    discountModalOpen.value = false
  }

  /**
   * 開啟庫存管理 Modal
   */
  function openInventoryModal(): void {
    inventoryModalOpen.value = true
  }

  /**
   * 關閉庫存管理 Modal
   */
  function closeInventoryModal(): void {
    inventoryModalOpen.value = false
  }

  /**
   * 開啟菜單管理 Modal
   */
  function openMenuManagementModal(): void {
    menuManagementModalOpen.value = true
  }

  /**
   * 關閉菜單管理 Modal
   */
  function closeMenuManagementModal(): void {
    menuManagementModalOpen.value = false
  }

  /**
   * 開啟新增品項 Modal（快速新增）
   */
  function openAddMenuItemModal(): void {
    addMenuItemModalOpen.value = true
  }

  /**
   * 關閉新增品項 Modal（快速新增）
   */
  function closeAddMenuItemModal(): void {
    addMenuItemModalOpen.value = false
  }

  /**
   * 關閉所有 Modal
   */
  function closeAllModals(): void {
    specModalOpen.value = false
    checkoutModalOpen.value = false
    reportModalOpen.value = false
    settingsModalOpen.value = false
    orderDetailModalOpen.value = false
    discountModalOpen.value = false
    inventoryModalOpen.value = false
    menuManagementModalOpen.value = false
    addMenuItemModalOpen.value = false
  }

  /**
   * 設定當前編輯的購物車品項索引
   */
  function setCurrentEditIndex(index: number): void {
    currentEditIndex.value = index
  }

  /**
   * 標記購物車需要更新
   */
  function markCartNeedsUpdate(): void {
    cartNeedsUpdate.value = true
  }

  /**
   * 標記購物車更新完成
   */
  function markCartUpdateComplete(): void {
    cartNeedsUpdate.value = false
  }

  /**
   * 設定購物車更新動畫幀 ID
   */
  function setPendingCartUpdateFrame(frameId: number | null): void {
    pendingCartUpdateFrame.value = frameId
  }

  /**
   * 顯示載入中
   */
  function showLoading(message: string = '載入中...'): void {
    loading.value = true
    loadingMessage.value = message
  }

  /**
   * 隱藏載入中
   */
  function hideLoading(): void {
    loading.value = false
    loadingMessage.value = ''
  }

  return {
    // State
    specModalOpen,
    checkoutModalOpen,
    reportModalOpen,
    settingsModalOpen,
    orderDetailModalOpen,
    discountModalOpen,
    inventoryModalOpen,
    menuManagementModalOpen,
    addMenuItemModalOpen,
    currentEditIndex,
    cartNeedsUpdate,
    pendingCartUpdateFrame,
    loading,
    loadingMessage,

    // Actions
    openSpecModal,
    closeSpecModal,
    openCheckoutModal,
    closeCheckoutModal,
    openReportModal,
    closeReportModal,
    openSettingsModal,
    closeSettingsModal,
    openOrderDetailModal,
    closeOrderDetailModal,
    openDiscountModal,
    closeDiscountModal,
    openInventoryModal,
    closeInventoryModal,
    openMenuManagementModal,
    closeMenuManagementModal,
    openAddMenuItemModal,
    closeAddMenuItemModal,
    closeAllModals,
    setCurrentEditIndex,
    markCartNeedsUpdate,
    markCartUpdateComplete,
    setPendingCartUpdateFrame,
    showLoading,
    hideLoading
  }
})
