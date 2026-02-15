<!--
  報表 Modal
  顯示銷售報表、熱銷商品、訂單明細
  支援日/週/月報表切換和 CSV 匯出
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useBusinessStore, useUiStore } from '@/stores'
import { useReports, useTouch, usePrinter } from '@/composables'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { showToast } from 'vant'
import type { Order } from '@/types'
import BaseModal from '@/components/common/BaseModal.vue'

const businessStore = useBusinessStore()
const uiStore = useUiStore()
const { todayStats, todayOrders, topSellingItems, generateDailyReport, exportOrdersToCSV } = useReports()
const { printReceipt } = usePrinter()

// 當前標籤頁（daily, weekly, monthly）
const currentTab = ref<'daily' | 'weekly' | 'monthly'>('daily')

// 日期選擇
const selectedDate = ref<string>(businessStore.businessDate)

// 搜尋關鍵字
const searchKeyword = ref<string>('')

// 展開的訂單（用於折疊功能）
const expandedOrders = ref<Set<string>>(new Set())

// 當前報表資料
const currentReport = computed(() => {
  if (currentTab.value === 'daily') {
    if (selectedDate.value === businessStore.businessDate) {
      return todayStats.value
    }
    return generateDailyReport(selectedDate.value)
  }
  // TODO: 週報表和月報表
  return todayStats.value
})

// 當前訂單列表
const currentOrders = computed(() => {
  if (currentTab.value === 'daily') {
    if (selectedDate.value === businessStore.businessDate) {
      return todayOrders.value
    }
    const report = generateDailyReport(selectedDate.value)
    return report?.orders || []
  }
  return []
})

// 過濾後的訂單（搜尋）
const filteredOrders = computed(() => {
  if (!searchKeyword.value.trim()) {
    return currentOrders.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return currentOrders.value.filter(order =>
    order.orderNumber.toLowerCase().includes(keyword) ||
    order.items.some(item => item.menuItem.name.toLowerCase().includes(keyword))
  )
})

// 切換標籤頁
const switchTab = (tab: 'daily' | 'weekly' | 'monthly'): void => {
  currentTab.value = tab
}

// 切換到今日
const selectToday = (): void => {
  selectedDate.value = businessStore.businessDate
}

// 切換到昨日
const selectYesterday = (): void => {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  selectedDate.value = formatDate(yesterday)
}

// 切換訂單折疊狀態
const toggleOrderExpand = (orderNumber: string): void => {
  if (expandedOrders.value.has(orderNumber)) {
    expandedOrders.value.delete(orderNumber)
  } else {
    expandedOrders.value.add(orderNumber)
  }
}

// 檢查訂單是否展開
const isOrderExpanded = (orderNumber: string): boolean => {
  return expandedOrders.value.has(orderNumber)
}

// 全部展開
const expandAll = (): void => {
  filteredOrders.value.forEach(order => {
    expandedOrders.value.add(order.orderNumber)
  })
}

// 全部收起
const collapseAll = (): void => {
  expandedOrders.value.clear()
}

// 匯出 CSV
const handleExportCSV = (): void => {
  const csv = exportOrdersToCSV(currentOrders.value)
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', `訂單明細_${selectedDate.value}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 關閉 Modal
const closeModal = (): void => {
  uiStore.closeReportModal()
  // 重置狀態
  currentTab.value = 'daily'
  selectedDate.value = businessStore.businessDate
  searchKeyword.value = ''
  expandedOrders.value.clear()
}

/**
 * 重新列印訂單
 */
const handleReprint = async (order: Order, event?: Event): Promise<void> => {
  // 阻止事件冒泡（避免觸發折疊）
  if (event) {
    event.stopPropagation()
  }

  try {
    await printReceipt(order)
    showToast('列印成功')
  } catch (error) {
    console.error('重新列印失敗：', error)
    showToast('列印失敗')
  }
}

// 觸控優化
const { createTouchHandlers } = useTouch({
  enableVibration: true,
  enableVisualFeedback: true
})
</script>

<template>
  <BaseModal
    :show="uiStore.reportModalOpen"
    title="銷售報表"
    width="900px"
    @close="closeModal"
  >
    <div class="reports-modal">
      <!-- 標籤頁切換 -->
      <div class="tabs">
        <button
          class="tab-btn"
          :class="{ active: currentTab === 'daily' }"
          v-bind="createTouchHandlers(() => switchTab('daily'))"
        >
          📅 日報表
        </button>
        <button
          class="tab-btn"
          :class="{ active: currentTab === 'weekly' }"
          v-bind="createTouchHandlers(() => switchTab('weekly'))"
        >
          📊 週報表
        </button>
        <button
          class="tab-btn"
          :class="{ active: currentTab === 'monthly' }"
          v-bind="createTouchHandlers(() => switchTab('monthly'))"
        >
          📈 月報表
        </button>
      </div>

      <!-- 日報表 -->
      <div v-if="currentTab === 'daily'" class="report-content">
        <!-- 日期選擇 -->
        <div class="date-selector">
          <input
            v-model="selectedDate"
            type="date"
            class="date-input"
          />
          <button
            class="quick-date-btn"
            v-bind="createTouchHandlers(selectToday)"
          >
            今日
          </button>
          <button
            class="quick-date-btn"
            v-bind="createTouchHandlers(selectYesterday)"
          >
            昨日
          </button>
        </div>

        <!-- 統計卡片 -->
        <div v-if="currentReport" class="stats-cards">
          <div class="stat-card">
            <div class="stat-label">營業額</div>
            <div class="stat-value primary">{{ formatCurrency(currentReport.totalRevenue) }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">總折扣</div>
            <div class="stat-value discount">{{ formatCurrency(currentReport.totalDiscount) }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">訂單數</div>
            <div class="stat-value">{{ currentReport.orderCount }} 筆</div>
          </div>
        </div>

        <!-- 熱銷商品 TOP 10 -->
        <div v-if="topSellingItems.length > 0" class="section">
          <h4 class="section-title">🔥 熱銷商品 TOP 10</h4>
          <div class="top-items-list">
            <div
              v-for="item in topSellingItems"
              :key="item.name"
              class="top-item"
            >
              <span class="item-rank">#{{ item.rank }}</span>
              <span class="item-name">{{ item.name }}</span>
              <span class="item-qty">{{ item.qty }} 份</span>
              <span class="item-revenue">{{ formatCurrency(item.revenue) }}</span>
            </div>
          </div>
        </div>

        <!-- 訂單明細 -->
        <div v-if="currentOrders.length > 0" class="section">
          <div class="section-header">
            <h4 class="section-title">📋 訂單明細（{{ filteredOrders.length }} 筆）</h4>
            <button
              class="export-btn"
              v-bind="createTouchHandlers(handleExportCSV)"
            >
              💾 匯出 CSV
            </button>
          </div>

          <!-- 搜尋框 -->
          <div class="search-section">
            <input
              v-model="searchKeyword"
              type="text"
              class="search-input"
              placeholder="搜尋訂單編號或品項名稱..."
            />
            <div class="batch-actions">
              <button
                class="batch-btn"
                v-bind="createTouchHandlers(expandAll)"
              >
                全部展開
              </button>
              <button
                class="batch-btn"
                v-bind="createTouchHandlers(collapseAll)"
              >
                全部收起
              </button>
            </div>
          </div>

          <!-- 訂單列表 -->
          <div class="orders-list">
            <div
              v-for="order in filteredOrders"
              :key="order.orderNumber"
              class="order-item"
              :class="{ expanded: isOrderExpanded(order.orderNumber) }"
            >
              <!-- 訂單標題（可點擊折疊） -->
              <div
                class="order-header"
                v-bind="createTouchHandlers(() => toggleOrderExpand(order.orderNumber))"
              >
                <span class="expand-icon">{{ isOrderExpanded(order.orderNumber) ? '▼' : '▶' }}</span>
                <span class="order-number">{{ order.orderNumber }}</span>
                <span class="order-time">{{ new Date(order.timestamp).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }) }}</span>
                <span class="order-total">{{ formatCurrency(order.total) }}</span>

                <!-- 重新列印按鈕 -->
                <button
                  class="print-btn"
                  @click.stop="handleReprint(order, $event)"
                  title="重新列印"
                >
                  🖨️
                </button>
              </div>

              <!-- 訂單明細（折疊內容） -->
              <div v-if="isOrderExpanded(order.orderNumber)" class="order-details">
                <div
                  v-for="(item, idx) in order.items"
                  :key="idx"
                  class="order-detail-item"
                >
                  <span class="detail-name">{{ item.menuItem.name }}</span>
                  <span class="detail-qty">× {{ item.qty }}</span>
                  <span class="detail-price">{{ formatCurrency(item.menuItem.price * item.qty) }}</span>
                </div>

                <div class="order-summary">
                  <div class="summary-row">
                    <span>小計</span>
                    <span>{{ formatCurrency(order.subtotal) }}</span>
                  </div>

                  <!-- 折扣明細 -->
                  <div v-if="order.discountDetails && order.discountDetails.length > 0" class="discount-details-section">
                    <div
                      v-for="discount in order.discountDetails"
                      :key="discount.ruleId"
                      class="summary-row discount-detail"
                    >
                      <span class="discount-label">{{ discount.description }}</span>
                      <span>-{{ formatCurrency(discount.amount) }}</span>
                    </div>
                  </div>

                  <!-- 手動折扣 -->
                  <div v-if="order.manualDiscount > 0" class="summary-row discount">
                    <span>手動折扣</span>
                    <span>-{{ formatCurrency(order.manualDiscount) }}</span>
                  </div>

                  <!-- 總折扣 -->
                  <div v-if="order.totalDiscount > 0" class="summary-row discount total-discount">
                    <span><strong>總折扣</strong></span>
                    <span><strong>-{{ formatCurrency(order.totalDiscount) }}</strong></span>
                  </div>

                  <div class="summary-row total">
                    <span>總計</span>
                    <span>{{ formatCurrency(order.total) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 無資料提示 -->
        <div v-else class="empty-state">
          <div class="empty-icon">📭</div>
          <p class="empty-text">此日期無訂單資料</p>
        </div>
      </div>

      <!-- 週報表（TODO） -->
      <div v-else-if="currentTab === 'weekly'" class="report-content">
        <div class="empty-state">
          <div class="empty-icon">🚧</div>
          <p class="empty-text">週報表功能開發中...</p>
        </div>
      </div>

      <!-- 月報表（TODO） -->
      <div v-else-if="currentTab === 'monthly'" class="report-content">
        <div class="empty-state">
          <div class="empty-icon">🚧</div>
          <p class="empty-text">月報表功能開發中...</p>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.reports-modal {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 標籤頁 */
.tabs {
  display: flex;
  gap: 8px;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 8px;
}

.tab-btn {
  flex: 1;
  padding: 12px 16px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 8px 8px 0 0;
  font-size: 15px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.tab-btn:hover {
  background-color: #e8e8e8;
}

.tab-btn.active {
  background-color: var(--primary-color, #ff6b35);
  color: white;
  font-weight: bold;
}

.tab-btn.pressed {
  transform: scale(0.95);
}

/* 報表內容 */
.report-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 日期選擇 */
.date-selector {
  display: flex;
  gap: 8px;
  align-items: center;
}

.date-input {
  flex: 1;
  padding: 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  transition: border-color 0.2s;
}

.date-input:focus {
  outline: none;
  border-color: var(--primary-color, #ff6b35);
}

.quick-date-btn {
  padding: 10px 20px;
  background-color: #e3f2fd;
  border: 2px solid #2196f3;
  border-radius: 8px;
  color: #1976d2;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.quick-date-btn:hover {
  background-color: #bbdefb;
}

.quick-date-btn.pressed {
  transform: scale(0.95);
}

/* 統計卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-value.primary {
  color: var(--primary-color, #ff6b35);
}

.stat-value.discount {
  color: #ef5350;
}

/* 區塊 */
.section {
  border-top: 2px solid #f0f0f0;
  padding-top: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin: 0 0 12px 0;
}

.export-btn {
  padding: 8px 16px;
  background-color: #4caf50;
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.export-btn:hover {
  background-color: #45a049;
}

.export-btn.pressed {
  transform: scale(0.95);
}

/* 熱銷商品 */
.top-items-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.top-item {
  display: grid;
  grid-template-columns: 40px 1fr 80px 100px;
  gap: 12px;
  align-items: center;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 6px;
}

.item-rank {
  font-size: 18px;
  font-weight: bold;
  color: var(--primary-color, #ff6b35);
  text-align: center;
}

.item-name {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.item-qty {
  font-size: 14px;
  color: #666;
  text-align: right;
}

.item-revenue {
  font-size: 15px;
  font-weight: 600;
  color: var(--primary-color, #ff6b35);
  text-align: right;
}

/* 搜尋區塊 */
.search-section {
  margin-bottom: 12px;
}

.search-input {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  margin-bottom: 8px;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color, #ff6b35);
}

.batch-actions {
  display: flex;
  gap: 8px;
  font-size: 13px;
}

.batch-btn {
  padding: 4px 12px;
  background: none;
  border: none;
  color: #2196f3;
  font-size: 13px;
  cursor: pointer;
  text-decoration: underline;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.batch-btn:hover {
  color: #1976d2;
  font-weight: 600;
}

/* 訂單列表 */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  /* 移除 max-height 和 overflow-y，讓內容自然展開 */
  /* 滾動由 .modal-body 統一處理 */
}

.order-item {
  background-color: #f9f9f9;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 12px;
}

.order-header {
  display: grid;
  grid-template-columns: 30px 120px 1fr 100px auto;
  gap: 12px;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.order-header:hover {
  background-color: #f0f0f0;
}

.expand-icon {
  font-size: 12px;
  color: #666;
}

.order-number {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-color, #ff6b35);
  font-family: monospace;
}

.order-time {
  font-size: 14px;
  color: #666;
}

.order-total {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  text-align: right;
}

.order-details {
  padding: 0 12px 12px 12px;
  border-top: 1px solid #e0e0e0;
}

.order-detail-item {
  display: grid;
  grid-template-columns: 1fr 80px 100px;
  gap: 12px;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
}

.detail-name {
  font-weight: 500;
}

.detail-qty {
  text-align: right;
}

.detail-price {
  text-align: right;
  font-weight: 500;
}

.order-summary {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e0e0e0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 14px;
  color: #666;
}

.summary-row.discount {
  color: var(--primary-color, #ff6b35);
}

.summary-row.total {
  padding-top: 8px;
  border-top: 1px solid #e0e0e0;
  font-size: 15px;
  font-weight: bold;
  color: #333;
}

/* 折扣明細區塊 */
.discount-details-section {
  padding: 8px 0;
  border-top: 1px dashed rgba(255, 107, 53, 0.3);
  margin-top: 4px;
}

.summary-row.discount-detail {
  color: var(--primary-color, #ff6b35);
  font-size: 13px;
  padding: 3px 0;
}

.discount-label {
  font-size: 13px;
  opacity: 0.9;
}

.summary-row.total-discount {
  border-top: 1px solid rgba(255, 107, 53, 0.3);
  margin-top: 4px;
  padding-top: 6px;
}

/* 空狀態 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  opacity: 0.3;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #999;
  margin: 0;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }

  .top-item {
    grid-template-columns: 30px 1fr 60px 80px;
    font-size: 14px;
  }

  .order-header {
    grid-template-columns: 30px 100px 1fr 80px auto;
    font-size: 13px;
  }

  .date-selector {
    flex-direction: column;
  }

  .date-input,
  .quick-date-btn {
    width: 100%;
  }
}

/* 重新列印按鈕 */
.print-btn {
  padding: 4px 8px;
  background-color: transparent;
  border: 1px solid var(--primary-color);
  border-radius: 4px;
  color: var(--primary-color);
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
  margin-left: auto;
}

.print-btn:hover {
  background-color: var(--primary-color);
  color: #fff;
}

.print-btn:active {
  transform: scale(0.95);
}
</style>
