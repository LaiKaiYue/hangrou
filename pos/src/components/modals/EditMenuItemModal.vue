<!--
  編輯菜單品項 Modal
  修改價格、描述、庫存等資訊
-->
<template>
  <!-- 使用 Teleport 和自定義固定定位 -->
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="isOpen" class="modal-overlay" @click.self="handleCancel">
        <div class="modal-container">
          <!-- 關閉按鈕 -->
          <div class="modal-close" @click="handleCancel">✕</div>

          <!-- Header -->
          <div class="modal-header">
            <h3>✏️ 編輯品項</h3>
            <p class="item-name">{{ item?.name }}</p>
          </div>

          <!-- Body -->
          <div class="modal-body">
            <van-form @submit="handleSubmit">
              <!-- 品項資訊 -->
              <van-cell-group title="品項資訊">
                <van-field
                  v-model="formData.name"
                  name="name"
                  label="品項名稱"
                  placeholder="品項名稱"
                />

                <van-field
                  v-model="formData.price"
                  name="price"
                  type="number"
                  label="價格"
                  placeholder="價格"
                  :rules="[{ pattern: /^\d+$/, message: '請輸入正整數' }]"
                >
                  <template #button>
                    <span>元</span>
                  </template>
                </van-field>

                <van-field
                  v-model="formData.icon"
                  name="icon"
                  label="圖示"
                  placeholder="圖示（emoji）"
                />

                <van-field
                  v-model="formData.desc"
                  name="desc"
                  label="描述"
                  type="textarea"
                  placeholder="品項描述"
                  maxlength="50"
                  show-word-limit
                />
              </van-cell-group>

              <!-- 庫存資訊 -->
              <van-cell-group title="庫存資訊" v-if="inventory">
                <van-cell title="當前單位" :value="inventory.unit" />

                <van-field
                  v-model="formData.currentStock"
                  name="currentStock"
                  type="number"
                  label="當前庫存"
                  placeholder="當前庫存數量"
                  :rules="[{ pattern: /^\d+$/, message: '請輸入正整數或 0' }]"
                >
                  <template #button>
                    <span>{{ inventory.unit }}</span>
                  </template>
                </van-field>

                <van-field
                  v-model="formData.safeStock"
                  name="safeStock"
                  type="number"
                  label="安全庫存"
                  placeholder="安全庫存量（選填）"
                >
                  <template #button>
                    <span>{{ inventory.unit }}</span>
                  </template>
                </van-field>

                <van-field
                  v-if="hasStockChange"
                  v-model="formData.adjustReason"
                  name="adjustReason"
                  label="調整原因"
                  type="textarea"
                  placeholder="例如：手動盤點調整、損耗等"
                  maxlength="100"
                  show-word-limit
                />
              </van-cell-group>

              <!-- 定時上下架與每日限量（新增） -->
              <van-cell-group title="定時上下架與每日限量" v-if="inventory">
                <van-field
                  v-model="formData.availableFrom"
                  name="availableFrom"
                  type="date"
                  label="可用開始日期"
                  placeholder="選填（不填表示立即可用）"
                />

                <van-field
                  v-model="formData.availableTo"
                  name="availableTo"
                  type="date"
                  label="可用結束日期"
                  placeholder="選填（不填表示無期限）"
                />

                <van-field
                  v-model="formData.dailyLimit"
                  name="dailyLimit"
                  type="number"
                  label="每日限量"
                  placeholder="選填（不填表示不限量）"
                >
                  <template #button>
                    <span>{{ inventory.unit }}</span>
                  </template>
                </van-field>

                <van-cell
                  v-if="inventory.dailySold > 0"
                  title="今日已售"
                  :value="`${inventory.dailySold} ${inventory.unit}`"
                />
              </van-cell-group>

              <van-cell-group v-else title="啟用庫存管理">
                <van-field
                  v-model="formData.currentStock"
                  name="initialStock"
                  type="number"
                  label="初始庫存"
                  placeholder="例如：100"
                  :rules="[{ pattern: /^\d+$/, message: '請輸入正整數或 0' }]"
                />

                <van-field
                  v-model="formData.unit"
                  name="unit"
                  label="單位"
                  placeholder="選擇單位"
                  readonly
                  @click="showUnitPicker = true"
                />

                <van-field
                  v-model="formData.safeStock"
                  name="safeStock"
                  type="number"
                  label="安全庫存"
                  placeholder="例如：20（選填）"
                >
                  <template #button>
                    <span style="font-size: 12px; color: #999;">低於此數量會警示</span>
                  </template>
                </van-field>
              </van-cell-group>

              <!-- 提交按鈕 -->
              <div class="button-group">
                <van-button plain @click="handleCancel">取消</van-button>
                <van-button type="primary" native-type="submit" :loading="loading">
                  儲存修改
                </van-button>
              </div>
            </van-form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- 單位選擇器 -->
  <van-popup
    v-model:show="showUnitPicker"
    position="bottom"
    teleport="body"
    :style="{ zIndex: 3000 }"
  >
    <van-picker
      :columns="unitColumns"
      @confirm="onUnitConfirm"
      @cancel="showUnitPicker = false"
    />
  </van-popup>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { showToast } from 'vant'
import { updateMenuItem } from '@/services/MenuService'
import { logStockChange } from '@/services/InventoryService'
import { useConfigStore, useInventoryStore } from '@/stores'
import { saveInventory } from '@/services/database'
import type { MenuItem, InventoryUnit } from '@/types'

interface Props {
  show: boolean
  item: MenuItem | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'success'): void
}>()

const isOpen = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

const configStore = useConfigStore()
const inventoryStore = useInventoryStore()
const loading = ref(false)

// 取得庫存資訊
const inventory = computed(() => {
  if (!props.item) return null
  return inventoryStore.getInventoryByItemId(props.item.id)
})

// 表單資料
const formData = ref({
  name: '',
  price: '',
  icon: '',
  desc: '',
  currentStock: '',
  unit: '',
  safeStock: '',
  adjustReason: '',
  // 新增：定時上下架與每日限量
  availableFrom: '',
  availableTo: '',
  dailyLimit: ''
})

// 庫存是否有變更
const hasStockChange = computed(() => {
  if (!inventory.value) return false
  return Number(formData.value.currentStock) !== inventory.value.currentStock
})

// 監聽 item 變化，初始化表單
watch(() => props.item, (newItem) => {
  if (newItem) {
    const inv = inventoryStore.getInventoryByItemId(newItem.id)
    formData.value = {
      name: newItem.name,
      price: String(newItem.price),
      icon: newItem.icon,
      desc: newItem.desc,
      currentStock: inv ? String(inv.currentStock) : '',
      unit: inv?.unit || '',
      safeStock: inv?.safeStock ? String(inv.safeStock) : '',
      adjustReason: '',
      // 新增：定時上下架與每日限量
      availableFrom: inv?.availableFrom || '',
      availableTo: inv?.availableTo || '',
      dailyLimit: inv?.dailyLimit ? String(inv.dailyLimit) : ''
    }
  }
}, { immediate: true })

// 單位選擇器
const showUnitPicker = ref(false)
const unitColumns = [
  { text: '串', value: '串' },
  { text: '瓶', value: '瓶' },
  { text: '公斤', value: '公斤' },
  { text: '份', value: '份' },
  { text: '個', value: '個' },
  { text: '盒', value: '盒' }
]

// 單位選擇確認
function onUnitConfirm({ selectedOptions }: any): void {
  formData.value.unit = selectedOptions[0].value
  showUnitPicker.value = false
}

// 取消
function handleCancel(): void {
  isOpen.value = false
}

// 提交表單
async function handleSubmit(): Promise<void> {
  if (!props.item) return

  loading.value = true

  try {
    let hasChanges = false

    // 更新品項資訊
    const itemUpdates: any = {}
    if (formData.value.name !== props.item.name) {
      itemUpdates.name = formData.value.name
      hasChanges = true
    }
    if (Number(formData.value.price) !== props.item.price) {
      itemUpdates.price = Number(formData.value.price)
      hasChanges = true
    }
    if (formData.value.icon !== props.item.icon) {
      itemUpdates.icon = formData.value.icon
      hasChanges = true
    }
    if (formData.value.desc !== props.item.desc) {
      itemUpdates.desc = formData.value.desc
      hasChanges = true
    }

    if (Object.keys(itemUpdates).length > 0) {
      await updateMenuItem(props.item.id, itemUpdates)
    }

    // 啟用庫存管理（品項原本沒有庫存）
    if (!inventory.value && formData.value.currentStock && formData.value.unit) {
      hasChanges = true

      // 驗證必填欄位
      if (!formData.value.unit) {
        showToast('請選擇單位')
        loading.value = false
        return
      }

      // 創建新的庫存記錄
      const now = new Date().toISOString()
      const newInventory = {
        itemId: props.item.id,
        itemName: formData.value.name || props.item.name,
        currentStock: Number(formData.value.currentStock),
        unit: formData.value.unit as InventoryUnit,
        safeStock: formData.value.safeStock ? Number(formData.value.safeStock) : undefined,
        lastRestockDate: undefined,
        availableFrom: undefined,
        availableTo: undefined,
        dailyLimit: undefined,
        dailySold: 0,
        createdAt: now,
        updatedAt: now
      }

      // 保存到 IndexedDB
      await saveInventory(newInventory)

      // 更新到 InventoryStore
      inventoryStore.updateInventoryObject(newInventory)

      showToast('庫存管理已啟用')
      emit('success')
      isOpen.value = false
      loading.value = false
      return
    }

    // 更新庫存資訊
    if (inventory.value) {
      const newStock = Number(formData.value.currentStock)
      const newSafeStock = formData.value.safeStock ? Number(formData.value.safeStock) : undefined
      const stockBefore = inventory.value.currentStock

      // 更新庫存數量
      if (newStock !== stockBefore) {
        hasChanges = true

        // 驗證調整原因
        if (!formData.value.adjustReason.trim()) {
          showToast('調整庫存時請填寫調整原因')
          loading.value = false
          return
        }

        // 更新庫存
        await inventoryStore.setStock(props.item.id, newStock)

        // 記錄庫存變更日誌
        await logStockChange({
          itemId: props.item.id,
          itemName: formData.value.name || props.item.name,
          changeType: 'adjustment',
          quantityChange: newStock - stockBefore,
          stockBefore: stockBefore,
          stockAfter: newStock,
          reason: formData.value.adjustReason.trim(),
          businessDate: new Date().toISOString().split('T')[0]
        })
      }

      // 更新安全庫存
      if (newSafeStock !== inventory.value.safeStock) {
        hasChanges = true
        const updatedInventory = {
          ...inventory.value,
          safeStock: newSafeStock,
          updatedAt: new Date().toISOString()
        }
        await saveInventory(updatedInventory)

        // 同步更新到 InventoryStore
        inventoryStore.updateInventoryObject(updatedInventory)
      }

      // 更新定時上下架與每日限量（新增）
      const newAvailableFrom = formData.value.availableFrom || undefined
      const newAvailableTo = formData.value.availableTo || undefined
      const newDailyLimit = formData.value.dailyLimit ? Number(formData.value.dailyLimit) : undefined

      if (
        newAvailableFrom !== inventory.value.availableFrom ||
        newAvailableTo !== inventory.value.availableTo ||
        newDailyLimit !== inventory.value.dailyLimit
      ) {
        hasChanges = true
        const updatedInventory = {
          ...inventory.value,
          availableFrom: newAvailableFrom,
          availableTo: newAvailableTo,
          dailyLimit: newDailyLimit,
          updatedAt: new Date().toISOString()
        }
        await saveInventory(updatedInventory)

        // 同步更新到 InventoryStore
        inventoryStore.updateInventoryObject(updatedInventory)
      }
    }

    if (!hasChanges) {
      showToast('沒有任何變更')
      isOpen.value = false
      return
    }

    // 重新載入菜單和庫存
    await configStore.refreshMenuItem(props.item.id)

    showToast('品項已更新')
    emit('success')
    isOpen.value = false
  } catch (error) {
    console.error('更新品項失敗：', error)
    showToast('更新失敗，請重試')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* 遮罩層 - 固定定位覆蓋整個視窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2500;
  padding: 20px;
}

/* Modal 容器 - 居中白色卡片 */
.modal-container {
  position: relative;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  background: #fff;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* 關閉按鈕 */
.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  z-index: 10;
  background: #f5f5f5;
  border-radius: 50%;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #e0e0e0;
  color: #666;
}

/* Header */
.modal-header {
  padding: 24px 24px 16px 24px;
  border-bottom: 1px solid #eee;
  flex-shrink: 0;
}

.modal-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #333;
  font-weight: 600;
}

.item-name {
  margin: 0;
  font-size: 14px;
  color: #666;
}

/* Body - 可滾動區域 */
.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  -webkit-overflow-scrolling: touch;
  background: #f5f5f5;
}

/* 調整 cell-group 間距 */
:deep(.van-cell-group) {
  margin-bottom: 16px;
}

/* 按鈕組 */
.button-group {
  display: flex;
  gap: 12px;
  padding: 16px 24px;
  background: #fff;
  border-top: 1px solid #eee;
}

.button-group button {
  flex: 1;
}

/* 自定義主色按鈕 */
:deep(.van-button--primary) {
  background-color: var(--primary-color, #FF6B35);
  border-color: var(--primary-color, #FF6B35);
}

:deep(.van-button--primary:active) {
  background-color: var(--secondary-color, #FF8C42);
  border-color: var(--secondary-color, #FF8C42);
}

/* 淡入淡出動畫 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-active .modal-container,
.modal-fade-leave-active .modal-container {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .modal-container,
.modal-fade-leave-to .modal-container {
  transform: scale(0.9);
  opacity: 0;
}

.modal-fade-enter-to .modal-container {
  transform: scale(1);
  opacity: 1;
}
</style>
