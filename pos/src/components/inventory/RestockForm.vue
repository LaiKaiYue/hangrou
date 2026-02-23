<!--
  進貨表單組件
  選擇品項、輸入數量、供應商、進貨價、日期
-->
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useConfigStore, useInventoryStore } from '@/stores'
import { addRestockRecord, saveInventory } from '@/services/database'
import { generateId, formatDate } from '@/utils/formatters'
import { showToast } from 'vant'
import { useTouch } from '@/composables'
import type { RestockRecord, InventoryUnit } from '@/types'

const configStore = useConfigStore()
const inventoryStore = useInventoryStore()
const { createTouchHandlers } = useTouch()

// Emits
const emit = defineEmits<{
  (e: 'success'): void
}>()

// 表單資料
interface RestockFormData {
  itemId: number | null
  quantity: number
  supplierName: string
  costPrice: number | undefined
  restockDate: string
  note: string
}

const formData = ref<RestockFormData>({
  itemId: null,
  quantity: 0,
  supplierName: '',
  costPrice: undefined,
  restockDate: formatDate(new Date()),
  note: ''
})

// 品項選項（下拉選單）
const itemOptions = computed(() => {
  return configStore.menuItems.map(item => ({
    text: `${item.icon} ${item.name}`,
    value: item.id
  }))
})

// 當前選中品項的庫存資訊
const currentInventory = computed(() => {
  if (!formData.value.itemId) return null
  return inventoryStore.getInventoryByItemId(formData.value.itemId)
})

// 當前選中品項的名稱
const currentItemName = computed(() => {
  if (!formData.value.itemId) return ''
  const item = configStore.getMenuItemById(formData.value.itemId)
  return item?.name || ''
})

// 當前選中品項的單位
const currentUnit = computed((): InventoryUnit => {
  if (!formData.value.itemId) return '串'
  const inventory = currentInventory.value
  return inventory?.unit || '串'
})

// 表單驗證
const validateForm = (): boolean => {
  if (!formData.value.itemId) {
    showToast('請選擇品項')
    return false
  }

  if (formData.value.quantity <= 0) {
    showToast('請輸入進貨數量')
    return false
  }

  if (!formData.value.supplierName.trim()) {
    showToast('請輸入供應商名稱')
    return false
  }

  if (!formData.value.restockDate) {
    showToast('請選擇進貨日期')
    return false
  }

  return true
}

// 提交表單
const handleSubmit = async (): Promise<void> => {
  if (!validateForm()) return

  try {
    // 建立進貨記錄
    const record: RestockRecord = {
      id: generateId('restock'),
      itemId: formData.value.itemId!,
      itemName: currentItemName.value,
      quantity: formData.value.quantity,
      unit: currentUnit.value,
      supplierName: formData.value.supplierName.trim(),
      costPrice: formData.value.costPrice,
      restockDate: formData.value.restockDate,
      note: formData.value.note.trim() || undefined,
      createdAt: new Date().toISOString()
    }

    // 儲存進貨記錄到 IndexedDB
    await addRestockRecord(record)

    // 更新庫存數量（Pinia Store）
    inventoryStore.increaseStock(formData.value.itemId!, formData.value.quantity)

    // 儲存更新後的庫存到 IndexedDB
    const updatedInventory = inventoryStore.getInventoryByItemId(formData.value.itemId!)
    if (updatedInventory) {
      await saveInventory(updatedInventory)
    }

    showToast('進貨成功')
    resetForm()
    emit('success')
  } catch (error) {
    console.error('進貨失敗：', error)
    showToast('進貨失敗，請稍後再試')
  }
}

// 重置表單
const resetForm = (): void => {
  formData.value = {
    itemId: null,
    quantity: 0,
    supplierName: '',
    costPrice: undefined,
    restockDate: formatDate(new Date()),
    note: ''
  }
}

// 當選擇品項時，自動填充今日日期
watch(() => formData.value.itemId, (newItemId) => {
  if (newItemId && !formData.value.restockDate) {
    formData.value.restockDate = formatDate(new Date())
  }
})
</script>

<template>
  <div class="restock-form">
    <van-form>
      <!-- 品項選擇 -->
      <van-field name="itemId" label="品項">
        <template #input>
          <van-dropdown-menu>
            <van-dropdown-item
              v-model="formData.itemId"
              :options="itemOptions"
              placeholder="請選擇品項"
            />
          </van-dropdown-menu>
        </template>
      </van-field>

      <!-- 當前庫存顯示 -->
      <van-cell
        v-if="currentInventory"
        title="當前庫存"
        :value="`${currentInventory.currentStock} ${currentInventory.unit}`"
        class="current-stock-cell"
      />

      <!-- 進貨數量 -->
      <van-field
        v-model.number="formData.quantity"
        type="number"
        name="quantity"
        label="進貨數量"
        placeholder="請輸入進貨數量"
        :rules="[{ required: true, message: '請輸入進貨數量' }]"
      />

      <!-- 供應商名稱 -->
      <van-field
        v-model="formData.supplierName"
        name="supplierName"
        label="供應商"
        placeholder="請輸入供應商名稱"
        :rules="[{ required: true, message: '請輸入供應商名稱' }]"
      />

      <!-- 進貨價格（可選） -->
      <van-field
        v-model.number="formData.costPrice"
        type="number"
        name="costPrice"
        label="進貨價格"
        placeholder="選填（新台幣）"
      />

      <!-- 進貨日期 -->
      <van-field
        v-model="formData.restockDate"
        name="restockDate"
        label="進貨日期"
        placeholder="請選擇日期"
        :rules="[{ required: true, message: '請選擇進貨日期' }]"
      />

      <!-- 備註 -->
      <van-field
        v-model="formData.note"
        name="note"
        label="備註"
        type="textarea"
        placeholder="選填"
        rows="2"
        maxlength="200"
        show-word-limit
      />

      <!-- 提交按鈕 -->
      <div class="form-actions">
        <van-button
          type="primary"
          block
          v-bind="createTouchHandlers(handleSubmit)"
        >
          確認進貨
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.restock-form {
  padding: 16px 0;
}

.current-stock-cell {
  background: #f0f9ff;
  border-left: 3px solid #3b82f6;
}

.current-stock-cell :deep(.van-cell__value) {
  color: #3b82f6;
  font-weight: bold;
}

.form-actions {
  padding: 24px 16px 16px;
}
</style>
