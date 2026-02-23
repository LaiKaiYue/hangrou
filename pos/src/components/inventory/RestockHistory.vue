<!--
  進貨歷史組件
  顯示進貨記錄列表，支援篩選和搜尋
-->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useConfigStore } from '@/stores'
import { queryRestockRecords } from '@/services/database'
import { formatDate, formatCurrency } from '@/utils/formatters'
import { showToast } from 'vant'
import type { RestockRecord, RestockQueryOptions } from '@/types'

const configStore = useConfigStore()

// 進貨記錄列表
const records = ref<RestockRecord[]>([])

// 載入中狀態
const loading = ref<boolean>(false)

// 篩選條件
const filterOptions = ref<RestockQueryOptions>({
  itemId: undefined,
  startDate: undefined,
  endDate: undefined,
  supplierName: undefined
})

// 搜尋關鍵字（供應商名稱）
const searchKeyword = ref<string>('')

// 品項選項（下拉選單）
const itemOptions = computed(() => {
  return [
    { text: '全部品項', value: 0 },
    ...configStore.menuItems.map(item => ({
      text: `${item.icon} ${item.name}`,
      value: item.id
    }))
  ]
})

// 載入進貨記錄
const loadRecords = async (): Promise<void> => {
  loading.value = true
  try {
    // 準備查詢條件
    const options: RestockQueryOptions = {
      itemId: filterOptions.value.itemId || undefined,
      startDate: filterOptions.value.startDate || undefined,
      endDate: filterOptions.value.endDate || undefined,
      supplierName: searchKeyword.value.trim() || undefined
    }

    // 查詢記錄
    records.value = await queryRestockRecords(options)
  } catch (error) {
    console.error('載入進貨記錄失敗：', error)
    showToast('載入失敗，請稍後再試')
  } finally {
    loading.value = false
  }
}

// 重置篩選條件
const resetFilters = (): void => {
  filterOptions.value = {
    itemId: undefined,
    startDate: undefined,
    endDate: undefined,
    supplierName: undefined
  }
  searchKeyword.value = ''
  loadRecords()
}

// 格式化進貨記錄顯示
const formatRecord = (record: RestockRecord) => {
  const parts: string[] = []

  // 數量和單位
  parts.push(`${record.quantity} ${record.unit}`)

  // 供應商
  parts.push(`供應商：${record.supplierName}`)

  // 進貨價（如果有）
  if (record.costPrice) {
    parts.push(`價格：${formatCurrency(record.costPrice)}`)
  }

  return parts.join(' | ')
}

// 統計資訊
const statistics = computed(() => {
  const totalRecords = records.value.length
  const totalQuantity = records.value.reduce((sum, r) => sum + r.quantity, 0)
  const totalCost = records.value.reduce((sum, r) => sum + (r.costPrice || 0), 0)

  return {
    totalRecords,
    totalQuantity,
    totalCost
  }
})

// 組件掛載時載入記錄
onMounted(() => {
  loadRecords()
})
</script>

<template>
  <div class="restock-history">
    <!-- 篩選區域 -->
    <div class="filter-section">
      <van-cell-group inset>
        <!-- 品項篩選 -->
        <van-field name="itemId" label="品項篩選">
          <template #input>
            <van-dropdown-menu>
              <van-dropdown-item
                v-model="filterOptions.itemId"
                :options="itemOptions"
                @change="loadRecords"
              />
            </van-dropdown-menu>
          </template>
        </van-field>

        <!-- 供應商搜尋 -->
        <van-field
          v-model="searchKeyword"
          label="供應商"
          placeholder="輸入供應商名稱搜尋"
          clearable
        >
          <template #button>
            <van-button size="small" type="primary" @click="loadRecords">
              搜尋
            </van-button>
          </template>
        </van-field>

        <!-- 日期範圍 -->
        <van-field
          v-model="filterOptions.startDate"
          name="startDate"
          label="開始日期"
          placeholder="選填"
          @change="loadRecords"
        />

        <van-field
          v-model="filterOptions.endDate"
          name="endDate"
          label="結束日期"
          placeholder="選填"
          @change="loadRecords"
        />
      </van-cell-group>

      <!-- 重置按鈕 -->
      <div class="filter-actions">
        <van-button plain size="small" @click="resetFilters">
          🔄 重置篩選
        </van-button>
      </div>
    </div>

    <!-- 統計資訊 -->
    <div class="statistics-section">
      <van-cell-group inset>
        <van-cell title="進貨記錄數" :value="`${statistics.totalRecords} 筆`" />
        <van-cell title="總進貨數量" :value="`${statistics.totalQuantity}`" />
        <van-cell
          v-if="statistics.totalCost > 0"
          title="總進貨金額"
          :value="formatCurrency(statistics.totalCost)"
        />
      </van-cell-group>
    </div>

    <!-- 進貨記錄列表 -->
    <div class="records-section">
      <van-loading v-if="loading" class="loading-spinner">載入中...</van-loading>

      <div v-else-if="records.length === 0" class="empty-state">
        <p>📦 尚無進貨記錄</p>
      </div>

      <van-cell-group v-else inset>
        <van-cell
          v-for="record in records"
          :key="record.id"
          :title="`${record.itemName}`"
          :label="formatDate(record.restockDate)"
          :value="formatRecord(record)"
        >
          <template #icon>
            <span class="record-icon">📥</span>
          </template>
        </van-cell>
      </van-cell-group>
    </div>
  </div>
</template>

<style scoped>
.restock-history {
  padding: 16px 0;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-actions {
  padding: 12px 16px;
  text-align: center;
}

.statistics-section {
  margin-bottom: 20px;
}

.statistics-section :deep(.van-cell__value) {
  color: #3b82f6;
  font-weight: bold;
}

.records-section {
  max-height: 400px;
  overflow-y: auto;
}

.loading-spinner {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: #999;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 16px;
}

.record-icon {
  font-size: 20px;
  margin-right: 8px;
}

:deep(.van-cell__label) {
  color: #666;
  font-size: 12px;
}

:deep(.van-cell__value) {
  font-size: 13px;
  color: #666;
}
</style>
