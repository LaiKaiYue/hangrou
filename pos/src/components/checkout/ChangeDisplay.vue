<!--
  找零顯示元件
  根據實收和應收金額計算找零，並顯示相應狀態
-->
<script setup lang="ts">
import { computed } from 'vue'
import { formatCurrency } from '@/utils/formatters'

// Props
interface Props {
  receivedAmount: number
  totalAmount: number
}

const props = defineProps<Props>()

// 計算找零
const changeAmount = computed(() => {
  return props.receivedAmount - props.totalAmount
})

// 是否金額不足
const isInsufficient = computed(() => changeAmount.value < 0)

// 是否已輸入金額
const hasInput = computed(() => props.receivedAmount > 0)
</script>

<template>
  <div v-if="hasInput" class="change-display">
    <!-- 金額不足警告 -->
    <div v-if="isInsufficient" class="insufficient">
      <div class="icon">⚠️</div>
      <div class="message">實收金額不足</div>
      <div class="amount">
        差額：{{ formatCurrency(Math.abs(changeAmount)) }}
      </div>
    </div>

    <!-- 找零顯示 -->
    <div v-else class="change-info">
      <div class="change-label">找零</div>
      <div class="change-amount">
        {{ formatCurrency(changeAmount) }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.change-display {
  padding: 16px;
  border-radius: 8px;
  text-align: center;
}

/* 金額不足警告 */
.insufficient {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  background-color: #ffe6e6;
  border: 2px solid #e74c3c;
  border-radius: 8px;
}

.insufficient .icon {
  font-size: 36px;
}

.insufficient .message {
  font-size: 18px;
  font-weight: 600;
  color: #e74c3c;
}

.insufficient .amount {
  font-size: 16px;
  color: #c0392b;
  font-weight: 500;
}

/* 找零顯示 */
.change-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  background-color: #e8f8f5;
  border: 2px solid #27ae60;
  border-radius: 8px;
}

.change-label {
  font-size: 16px;
  font-weight: 500;
  color: #229954;
}

.change-amount {
  font-size: 36px;
  font-weight: 700;
  color: #27ae60;
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .change-display {
    padding: 20px;
  }

  .insufficient .icon {
    font-size: 42px;
  }

  .insufficient .message {
    font-size: 20px;
  }

  .insufficient .amount {
    font-size: 18px;
  }

  .change-label {
    font-size: 18px;
  }

  .change-amount {
    font-size: 42px;
  }
}
</style>
