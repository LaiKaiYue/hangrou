<!--
  設定 Modal
  管理折扣規則（新增、編輯、刪除）
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUiStore, useDiscountStore, useConfigStore } from '@/stores'
import { usePrinterStore } from '@/stores/printer'
import { useTouch } from '@/composables/useTouch'
import { usePrinter } from '@/composables/usePrinter'
import { formatCurrency } from '@/utils/formatters'
import { showDialog, showToast } from 'vant'
import BaseModal from '@/components/common/BaseModal.vue'
import type { DiscountRule, DiscountType, MenuCategory } from '@/types'

const uiStore = useUiStore()
const discountStore = useDiscountStore()
const configStore = useConfigStore()
const printerStore = usePrinterStore()
const { testPrint, printQueueOrders } = usePrinter()

// Modal 開啟狀態
const isOpen = computed(() => uiStore.settingsModalOpen)

// 關閉 Modal
const closeModal = (): void => {
  uiStore.closeSettingsModal()
  resetForm()
}

// ===== 活動標籤頁 =====

// 活動標籤頁
const activeTab = ref(0)

// 列印模式文字
const printerModeText = computed(() => {
  return printerStore.mode === 'browser' ? '瀏覽器列印' : '藍牙列印機'
})

// 處理設定變更
const handleSettingChange = () => {
  showToast('設定已儲存')
}

// 測試列印
const handleTestPrint = async () => {
  try {
    await testPrint()
    showToast('測試列印成功')
  } catch (error) {
    showToast('測試列印失敗')
  }
}

// 列印佇列訂單
const handlePrintQueue = async () => {
  showDialog({
    title: '列印待處理訂單',
    message: `有 ${printerStore.printQueue.length} 張訂單待列印，是否立即列印？`,
    showCancelButton: true,
    confirmButtonText: '立即列印',
    cancelButtonText: '稍後'
  }).then(async () => {
    try {
      const failed = await printQueueOrders()
      if (failed.length === 0) {
        showToast('列印完成')
      } else {
        showToast(`${failed.length} 張訂單列印失敗`)
      }
    } catch (error) {
      showToast('部分訂單列印失敗')
    }
  }).catch(() => {
    // 用戶取消
  })
}

// ===== 規則列表 =====

// 折扣規則列表
const rules = computed(() => discountStore.rules)

// 獲取規則描述文字
const getRuleDescription = (rule: DiscountRule): string => {
  let target = ''

  if (rule.type === 'item') {
    target = rule.itemName || '未知品項'
  } else if (rule.type === 'category') {
    const categoryName = rule.category ? configStore.categoryNames[rule.category] : rule.category
    target = `${categoryName}類`
  } else if (rule.type === 'total') {
    target = '任何品項'
  } else if (rule.type === 'price' && rule.priceThreshold) {
    target = `價格 ${formatCurrency(rule.priceThreshold)} 的品項`
  }

  return `購買 ${rule.quantity} 串${target}折扣 ${formatCurrency(rule.discountAmount)}`
}

// ===== 新增/編輯表單 =====

// 表單顯示狀態
const showForm = ref(false)

// 編輯模式（true = 編輯，false = 新增）
const isEditMode = ref(false)

// 當前編輯的規則 ID
const editingRuleId = ref<number | null>(null)

// 表單資料
const formData = ref<{
  type: DiscountType
  itemId: number | null
  category: MenuCategory | null
  priceThreshold: number | null
  quantity: number
  discountAmount: number
}>({
  type: 'item',
  itemId: null,
  category: null,
  priceThreshold: null,
  quantity: 3,
  discountAmount: 5
})

// 折扣類型選項
const discountTypes = [
  { value: 'item' as DiscountType, label: '單一品項折扣', desc: '針對特定品項' },
  { value: 'category' as DiscountType, label: '分類折扣', desc: '針對整個分類' },
  { value: 'total' as DiscountType, label: '總數量折扣', desc: '購物車總數量' },
  { value: 'price' as DiscountType, label: '依價格折扣', desc: '同價格品項' }
]

// 菜單品項選項（排除飲料）
const menuItems = computed(() => {
  return configStore.menuItems.filter(item => item.category !== 'drink')
})

// 分類選項（排除全部和飲料）
const categories = computed(() => {
  return configStore.categories
    .filter(c => c !== 'all' && c !== 'drink')
    .map(c => ({
      value: c,
      label: configStore.categoryNames[c]
    }))
})

// 獨特價格列表（排除飲料，由低到高排序）
const uniquePrices = computed(() => {
  const prices = configStore.menuItems
    .filter(item => item.category !== 'drink')
    .map(item => item.price)
  return [...new Set(prices)].sort((a, b) => a - b)
})

// 表單驗證
const isFormValid = computed(() => {
  if (formData.value.quantity < 1) return false
  if (formData.value.discountAmount < 1) return false

  if (formData.value.type === 'item' && !formData.value.itemId) return false
  if (formData.value.type === 'category' && !formData.value.category) return false
  if (formData.value.type === 'price' && !formData.value.priceThreshold) return false

  return true
})

// 開啟新增表單
const openAddForm = (): void => {
  isEditMode.value = false
  editingRuleId.value = null
  resetForm()
  showForm.value = true
}

// 開啟編輯表單
const openEditForm = (rule: DiscountRule): void => {
  isEditMode.value = true
  editingRuleId.value = rule.id

  formData.value = {
    type: rule.type,
    itemId: rule.itemId || null,
    category: rule.category || null,
    priceThreshold: rule.priceThreshold || null,
    quantity: rule.quantity,
    discountAmount: rule.discountAmount
  }

  showForm.value = true
}

// 重置表單
const resetForm = (): void => {
  formData.value = {
    type: 'item',
    itemId: null,
    category: null,
    priceThreshold: null,
    quantity: 3,
    discountAmount: 5
  }
  showForm.value = false
  isEditMode.value = false
  editingRuleId.value = null
}

// 儲存規則
const saveRule = (): void => {
  if (!isFormValid.value) {
    alert('請填寫完整資訊')
    return
  }

  // 建立規則物件
  const ruleData: Omit<DiscountRule, 'id'> = {
    type: formData.value.type,
    quantity: formData.value.quantity,
    discountAmount: formData.value.discountAmount
  }

  // 根據類型加入對應欄位
  if (formData.value.type === 'item' && formData.value.itemId) {
    ruleData.itemId = formData.value.itemId
    const item = configStore.getMenuItemById(formData.value.itemId)
    ruleData.itemName = item?.name || '未知品項'
  } else if (formData.value.type === 'category' && formData.value.category) {
    ruleData.category = formData.value.category
  } else if (formData.value.type === 'price' && formData.value.priceThreshold) {
    ruleData.priceThreshold = formData.value.priceThreshold
  }

  // 新增或更新
  if (isEditMode.value && editingRuleId.value !== null) {
    discountStore.updateRule(editingRuleId.value, ruleData)
  } else {
    discountStore.addRule(ruleData)
  }

  resetForm()
}

// 刪除規則
const deleteRule = (id: number): void => {
  if (confirm('確定要刪除此折扣規則嗎？')) {
    discountStore.deleteRule(id)
  }
}

// 觸控事件處理
const { createTouchHandlers } = useTouch()
</script>

<template>
  <BaseModal
    :show="isOpen"
    :max-height="'90vh'"
    title="設定"
    @close="closeModal"
  >
    <div class="settings-modal">
      <van-tabs v-model:active="activeTab">
        <!-- Tab 1: 折扣規則 -->
        <van-tab title="折扣規則">
          <!-- 折扣規則列表 -->
          <div v-if="!showForm" class="rules-section">
        <div class="section-header">
          <h3 class="section-title">折扣規則</h3>
          <button
            class="btn btn-primary"
            v-bind="createTouchHandlers(openAddForm)"
          >
            ➕ 新增規則
          </button>
        </div>

        <!-- 規則列表 -->
        <div v-if="rules.length > 0" class="rules-list">
          <div
            v-for="rule in rules"
            :key="rule.id"
            class="rule-item"
          >
            <div class="rule-info">
              <div class="rule-type">
                {{ discountTypes.find(t => t.value === rule.type)?.label }}
              </div>
              <div class="rule-desc">
                {{ getRuleDescription(rule) }}
              </div>
            </div>
            <div class="rule-actions">
              <button
                class="btn btn-small"
                v-bind="createTouchHandlers(() => openEditForm(rule))"
              >
                ✏️ 編輯
              </button>
              <button
                class="btn btn-small btn-danger"
                v-bind="createTouchHandlers(() => deleteRule(rule.id))"
              >
                🗑️ 刪除
              </button>
            </div>
          </div>
        </div>

        <!-- 無規則提示 -->
        <div v-else class="empty-state">
          <div class="empty-icon">📋</div>
          <p class="empty-text">尚無折扣規則</p>
          <p class="empty-hint">點擊「新增規則」開始設定</p>
        </div>
      </div>

      <!-- 新增/編輯表單 -->
      <div v-else class="form-section">
        <div class="section-header">
          <h3 class="section-title">
            {{ isEditMode ? '編輯規則' : '新增規則' }}
          </h3>
        </div>

        <form class="rule-form" @submit.prevent="saveRule">
          <!-- 折扣類型選擇 -->
          <div class="form-group">
            <label class="form-label">折扣類型</label>
            <select v-model="formData.type" class="form-select">
              <option
                v-for="type in discountTypes"
                :key="type.value"
                :value="type.value"
              >
                {{ type.label }} - {{ type.desc }}
              </option>
            </select>
          </div>

          <!-- 單一品項選擇 -->
          <div v-if="formData.type === 'item'" class="form-group">
            <label class="form-label">選擇品項</label>
            <select v-model="formData.itemId" class="form-select">
              <option :value="null" disabled>請選擇品項</option>
              <option
                v-for="item in menuItems"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }} ({{ formatCurrency(item.price) }})
              </option>
            </select>
          </div>

          <!-- 分類選擇 -->
          <div v-if="formData.type === 'category'" class="form-group">
            <label class="form-label">選擇分類</label>
            <select v-model="formData.category" class="form-select">
              <option :value="null" disabled>請選擇分類</option>
              <option
                v-for="cat in categories"
                :key="cat.value"
                :value="cat.value"
              >
                {{ cat.label }}
              </option>
            </select>
          </div>

          <!-- 價格選擇 -->
          <div v-if="formData.type === 'price'" class="form-group">
            <label class="form-label">選擇價格</label>
            <select v-model="formData.priceThreshold" class="form-select">
              <option :value="null" disabled>請選擇價格</option>
              <option
                v-for="price in uniquePrices"
                :key="price"
                :value="price"
              >
                {{ formatCurrency(price) }}
              </option>
            </select>
          </div>

          <!-- 數量門檻 -->
          <div class="form-group">
            <label class="form-label">數量門檻（串）</label>
            <input
              v-model.number="formData.quantity"
              type="number"
              class="form-input"
              min="1"
              step="1"
              placeholder="例如：3"
            />
          </div>

          <!-- 折扣金額 -->
          <div class="form-group">
            <label class="form-label">折扣金額（元）</label>
            <input
              v-model.number="formData.discountAmount"
              type="number"
              class="form-input"
              min="1"
              step="1"
              placeholder="例如：5"
            />
          </div>

          <!-- 預覽 -->
          <div v-if="isFormValid" class="form-preview">
            <strong>預覽：</strong>
            <span>{{ getRuleDescription(formData as any) }}</span>
          </div>

          <!-- 表單按鈕 -->
          <div class="form-actions">
            <button
              type="button"
              class="btn btn-secondary"
              v-bind="createTouchHandlers(resetForm)"
            >
              取消
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="!isFormValid"
              v-bind="createTouchHandlers(saveRule)"
            >
              {{ isEditMode ? '儲存' : '新增' }}
            </button>
          </div>
        </form>
      </div>
        </van-tab>

        <!-- Tab 2: 列印設定 -->
        <van-tab title="列印設定">
          <div class="settings-section">
            <!-- 列印模式顯示 -->
            <van-cell title="列印模式" :value="printerModeText" />

            <!-- 自動列印開關 -->
            <van-cell title="結帳後自動列印">
              <template #right-icon>
                <van-switch
                  v-model="printerStore.settings.autoPrint"
                  @change="handleSettingChange"
                />
              </template>
            </van-cell>

            <!-- 列印份數 -->
            <van-cell title="列印份數">
              <template #value>
                <span class="setting-value">{{ printerStore.settings.copies }} 份</span>
              </template>
            </van-cell>
            <van-stepper
              v-model="printerStore.settings.copies"
              :min="1"
              :max="5"
              @change="handleSettingChange"
              class="stepper-centered"
            />

            <!-- 紙張寬度 -->
            <van-cell title="紙張寬度">
              <template #right-icon>
                <van-radio-group
                  v-model="printerStore.settings.paperWidth"
                  direction="horizontal"
                  @change="handleSettingChange"
                >
                  <van-radio :name="58">58mm</van-radio>
                  <van-radio :name="80">80mm</van-radio>
                </van-radio-group>
              </template>
            </van-cell>

            <!-- 測試列印 -->
            <div class="button-group">
              <van-button
                type="primary"
                block
                @click="handleTestPrint"
              >
                測試列印
              </van-button>
            </div>

            <!-- 列印佇列提示 -->
            <van-cell
              v-if="printerStore.printQueue.length > 0"
              title="待列印訂單"
              :value="`${printerStore.printQueue.length} 張`"
              is-link
              @click="handlePrintQueue"
            />
          </div>
        </van-tab>
      </van-tabs>
    </div>
  </BaseModal>
</template>

<style scoped>
.settings-modal {
  min-height: 400px;
}

/* Section Header */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

/* 規則列表 */
.rules-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rule-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f8f9fa;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.rule-item:hover {
  background-color: #f0f0f0;
}

.rule-info {
  flex: 1;
}

.rule-type {
  font-size: 12px;
  font-weight: bold;
  color: #ff6b35;
  margin-bottom: 4px;
}

.rule-desc {
  font-size: 14px;
  color: #333;
}

.rule-actions {
  display: flex;
  gap: 8px;
}

/* 表單 */
.rule-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: bold;
  color: #555;
}

.form-select,
.form-input {
  padding: 12px;
  font-size: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: white;
  transition: border-color 0.2s;
}

.form-select:focus,
.form-input:focus {
  outline: none;
  border-color: #ff6b35;
}

.form-select option:disabled {
  color: #aaa;
}

.form-preview {
  padding: 12px;
  background-color: #fff8f5;
  border: 1px dashed #ff6b35;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
}

.form-preview strong {
  color: #ff6b35;
  margin-right: 8px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

/* 按鈕樣式 */
.btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background-color: #f0f0f0;
  color: #333;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn:active,
.btn.pressed {
  transform: scale(0.95);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #ff6b35;
  color: white;
}

.btn-primary:hover {
  background-color: #ff5722;
}

.btn-secondary {
  background-color: #e0e0e0;
  color: #555;
}

.btn-secondary:hover {
  background-color: #d0d0d0;
}

.btn-small {
  padding: 8px 16px;
  font-size: 14px;
}

.btn-danger {
  background-color: #ff4444;
  color: white;
}

.btn-danger:hover {
  background-color: #cc0000;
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
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 18px;
  font-weight: bold;
  color: #666;
  margin: 0 0 8px 0;
}

.empty-hint {
  font-size: 14px;
  color: #999;
  margin: 0;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .rule-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .rule-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions .btn {
    width: 100%;
  }
}

/* 列印設定 */
.settings-section {
  padding: 16px;
}

.setting-value {
  color: var(--van-primary-color);
  font-weight: 500;
}

.button-group {
  margin-top: 24px;
}

.stepper-centered {
  display: flex;
  justify-content: center;
  padding: 16px;
}
</style>
