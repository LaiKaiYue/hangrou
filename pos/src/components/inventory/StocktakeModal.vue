<!--
  庫存盤點 Modal
  批次盤點所有品項
-->
<template>
  <van-popup
    v-model:show="isOpen"
    position="center"
    :style="{ width: '90%', maxHeight: '90vh' }"
    closeable
  >
    <div class="stocktake-modal">
      <!-- Header -->
      <div class="modal-header">
        <h3>📦 庫存盤點</h3>
        <p class="stocktake-date">盤點日期：{{ stocktakeDate }}</p>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <van-cell-group>
          <van-cell
            v-for="item in stocktakeItems"
            :key="item.itemId"
            class="stocktake-item"
          >
            <template #title>
              <div class="item-info">
                <span class="item-icon">{{ item.icon }}</span>
                <span class="item-name">{{ item.itemName }}</span>
              </div>
            </template>

            <template #value>
              <div class="stock-info">
                <!-- 系統庫存 -->
                <div class="system-stock">
                  系統：{{ item.systemStock }} {{ item.unit }}
                </div>

                <!-- 實際數量輸入 -->
                <van-stepper
                  v-model="item.actualStock"
                  min="0"
                  max="9999"
                  :step="1"
                  @change="calculateDifference(item)"
                />

                <!-- 差異顯示 -->
                <div
                  class="difference"
                  :class="{
                    'positive': item.difference > 0,
                    'negative': item.difference < 0
                  }"
                >
                  {{ item.difference > 0 ? '+' : '' }}{{ item.difference }}
                </div>
              </div>
            </template>
          </van-cell>
        </van-cell-group>

        <!-- 統計資訊 -->
        <div class="summary">
          <van-cell title="總差異" :value="totalDifference.toString()" />
        </div>

        <!-- 備註 -->
        <van-field
          v-model="note"
          label="盤點備註"
          type="textarea"
          placeholder="選填，例如：營業前例行盤點"
          maxlength="200"
          show-word-limit
        />
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <van-button plain @click="handleCancel">取消</van-button>
        <van-button type="primary" @click="handleSubmit">提交盤點結果</van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useInventoryStore, useConfigStore } from '@/stores'
import { submitStocktake } from '@/services/InventoryService'
import { showToast, showConfirmDialog } from 'vant'
import type { StocktakeItem } from '@/types'

interface Props {
  show: boolean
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

const inventoryStore = useInventoryStore()
const configStore = useConfigStore()

const stocktakeDate = ref(new Date().toISOString().split('T')[0])
const stocktakeItems = ref<StocktakeItem[]>([])
const note = ref('')

// 初始化盤點項目
watch(isOpen, (newOpen) => {
  if (newOpen) {
    initStocktakeItems()
  }
})

function initStocktakeItems(): void {
  stocktakeItems.value = inventoryStore.allInventory.map(inv => {
    const menuItem = configStore.getMenuItemById(inv.itemId)
    return {
      itemId: inv.itemId,
      itemName: inv.itemName,
      systemStock: inv.currentStock,
      actualStock: inv.currentStock, // 預設為系統庫存
      difference: 0,
      unit: inv.unit,
      icon: menuItem?.icon || '📦'
    }
  })
}

// 計算差異
function calculateDifference(item: StocktakeItem): void {
  item.difference = item.actualStock - item.systemStock
}

// 總差異
const totalDifference = computed(() => {
  return stocktakeItems.value.reduce((sum, item) => sum + item.difference, 0)
})

function handleCancel(): void {
  isOpen.value = false
}

async function handleSubmit(): Promise<void> {
  // 檢查是否有較大差異（> 20%）
  const largeDifferences = stocktakeItems.value.filter(item => {
    if (item.systemStock === 0) return false
    const percentDiff = Math.abs(item.difference / item.systemStock)
    return percentDiff > 0.2 // 差異超過 20%
  })

  if (largeDifferences.length > 0) {
    try {
      await showConfirmDialog({
        title: '盤點差異較大',
        message: `以下品項差異超過 20%：\n${largeDifferences.map(item => `${item.itemName}：${item.difference > 0 ? '+' : ''}${item.difference}`).join('\n')}\n\n是否確認提交？`
      })
    } catch {
      return // 用戶取消
    }
  }

  try {
    await submitStocktake({
      stocktakeDate: stocktakeDate.value,
      items: stocktakeItems.value,
      note: note.value
    })

    showToast('盤點完成')
    emit('success')
    isOpen.value = false
  } catch (error) {
    console.error('盤點失敗：', error)
    showToast('盤點失敗，請重試')
  }
}
</script>

<style scoped>
.stocktake-modal {
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.modal-header {
  padding: 16px;
  border-bottom: 1px solid #eee;
  flex-shrink: 0;
}

.modal-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #333;
}

.stocktake-date {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 0;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #eee;
  flex-shrink: 0;
}

.modal-footer button {
  flex: 1;
}

.item-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-icon {
  font-size: 20px;
}

.item-name {
  font-size: 14px;
  font-weight: 500;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-stock {
  min-width: 80px;
  font-size: 14px;
  color: #666;
}

.difference {
  min-width: 40px;
  text-align: center;
  font-weight: bold;
}

.difference.positive {
  color: #52c41a; /* 綠色 */
}

.difference.negative {
  color: #ff4d4f; /* 紅色 */
}

.summary {
  margin-top: 16px;
}
</style>
