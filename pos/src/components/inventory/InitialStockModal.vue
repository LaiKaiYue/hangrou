<!--
  初始庫存設定 Modal
  一次性批量設定所有品項的初始庫存和單位
-->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useConfigStore, useInventoryStore } from '@/stores'
import { bulkSaveInventory } from '@/services/database'
import { showToast, showDialog } from 'vant'
import { useTouch } from '@/composables'
import BaseModal from '@/components/common/BaseModal.vue'
import type { InventoryUnit } from '@/types'

const configStore = useConfigStore()
const inventoryStore = useInventoryStore()
const { createTouchHandlers } = useTouch()

// Props
interface Props {
  show: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success'): void
}>()

// 單位選項
const unitOptions: InventoryUnit[] = ['串', '瓶', '公斤', '份', '個', '盒']

// 初始庫存表單資料
interface InitialStockFormItem {
  itemId: number
  itemName: string
  currentStock: number
  unit: InventoryUnit
  safeStock?: number
}

const formItems = ref<InitialStockFormItem[]>([])

// 初始化表單資料（根據 menuItems）
const initializeForm = (): void => {
  formItems.value = configStore.menuItems.map(item => ({
    itemId: item.id,
    itemName: item.name,
    currentStock: 0,
    unit: '串', // 預設單位
    safeStock: undefined
  }))
}

// 提交表單
const handleSubmit = async (): Promise<void> => {
  // 驗證：至少有一個品項設定了庫存
  const hasStock = formItems.value.some(item => item.currentStock > 0)
  if (!hasStock) {
    showToast('請至少設定一個品項的庫存數量')
    return
  }

  try {
    // 儲存到 Pinia Store
    inventoryStore.initializeInventory(formItems.value)

    // 儲存到 IndexedDB
    const inventoryList = formItems.value.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      currentStock: item.currentStock,
      unit: item.unit,
      safeStock: item.safeStock,
      lastRestockDate: undefined,
      // 新增：定時上下架和每日限量欄位
      availableFrom: undefined,
      availableTo: undefined,
      dailyLimit: undefined,
      dailySold: 0,
      // 時間戳
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }))
    await bulkSaveInventory(inventoryList)

    showToast('初始庫存設定成功')
    emit('success')
    emit('close')
  } catch (error) {
    console.error('設定初始庫存失敗：', error)
    showToast('設定失敗，請稍後再試')
  }
}

// 關閉確認
const handleClose = (): void => {
  if (formItems.value.some(item => item.currentStock > 0)) {
    showDialog({
      title: '確認離開',
      message: '尚未儲存初始庫存設定，確定要離開嗎？',
      showCancelButton: true
    }).then(() => {
      emit('close')
    }).catch(() => {
      // 取消
    })
  } else {
    emit('close')
  }
}

// 當 Modal 開啟時初始化表單
watch(() => props.show, (newShow) => {
  if (newShow) {
    initializeForm()
  }
})
</script>

<template>
  <BaseModal
    :show="show"
    title="初始庫存設定"
    width="700px"
    :close-on-mask-click="false"
    @close="handleClose"
  >
    <div class="initial-stock-form">
      <!-- 無品項提示 -->
      <div v-if="formItems.length === 0" class="empty-state">
        <van-empty
          image="search"
          description="目前尚無菜單品項"
        >
          <template #description>
            <p>請先到「菜單管理」新增品項，</p>
            <p>然後再回來設定庫存。</p>
          </template>
        </van-empty>
      </div>

      <!-- 有品項時顯示表單 -->
      <div v-else>
        <p class="form-tip">
          為每個品項設定初始庫存數量和單位。完成後可在「庫存管理」中進行後續調整。
        </p>

      <!-- 品項列表 -->
      <div class="stock-list">
        <van-cell-group inset>
          <van-cell
            v-for="item in formItems"
            :key="item.itemId"
            :title="item.itemName"
          >
            <template #value>
              <div class="stock-input-group">
                <!-- 數量輸入 -->
                <van-stepper
                  v-model="item.currentStock"
                  :min="0"
                  :max="9999"
                  :step="1"
                  input-width="60px"
                />

                <!-- 單位選擇 -->
                <van-dropdown-menu>
                  <van-dropdown-item
                    v-model="item.unit"
                    :options="unitOptions.map(u => ({ text: u, value: u }))"
                  />
                </van-dropdown-menu>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
      </div>
      </div>
    </div>

    <!-- Footer 按鈕 -->
    <template #footer>
      <div class="footer-buttons">
        <van-button plain @click="handleClose">
          {{ formItems.length === 0 ? '關閉' : '取消' }}
        </van-button>
        <van-button
          v-if="formItems.length > 0"
          type="primary"
          v-bind="createTouchHandlers(handleSubmit)"
        >
          完成設定
        </van-button>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.initial-stock-form {
  padding: 0;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
}

.empty-state p {
  margin: 4px 0;
  color: #666;
  font-size: 14px;
}

.form-tip {
  background: #fff7e6;
  border: 1px solid #ffd591;
  padding: 12px;
  border-radius: 8px;
  color: #ad6800;
  margin-bottom: 20px;
  font-size: 14px;
}

.stock-list {
  max-height: 500px;
  overflow-y: auto;
}

.stock-input-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.footer-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.footer-buttons .van-button {
  flex: 1;
  min-width: 100px;
}
</style>
