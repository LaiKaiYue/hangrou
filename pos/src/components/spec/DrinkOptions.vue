<!--
  飲料規格選擇元件
  提供溫度、冰塊、甜度選項
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSpecStore } from '@/stores'
import { useTouch } from '@/composables'
import type { DrinkTemperature, IceLevel, SugarLevel } from '@/types'

const specStore = useSpecStore()
const { createTouchHandlers } = useTouch()

// 溫度選項
const temperatureOptions: DrinkTemperature[] = ['冰', '熱']

// 冰塊選項
const iceLevelOptions: IceLevel[] = ['正常冰', '少冰', '去冰']

// 甜度選項
const sugarLevelOptions: SugarLevel[] = ['全糖', '少糖', '半糖', '微糖', '無糖']

// 當前選擇
const currentTemp = computed(() => specStore.drinkTemp)
const currentIceLevel = computed(() => specStore.iceLevel)
const currentSugarLevel = computed(() => specStore.sugarLevel)
const currentItem = computed(() => specStore.currentItem)

/**
 * 是否顯示冰塊選項（僅當溫度為「冰」時顯示）
 */
const showIceLevel = computed(() => currentTemp.value === '冰')

/**
 * 是否顯示甜度選項（啤酒除外）
 */
const showSugarLevel = computed(() => {
  return currentItem.value?.name !== '啤酒'
})

/**
 * 選擇溫度
 */
const selectTemperature = (temp: DrinkTemperature): void => {
  specStore.setDrinkTemperature(temp)
}

/**
 * 選擇冰塊
 */
const selectIceLevel = (level: IceLevel): void => {
  specStore.setIceLevel(level)
}

/**
 * 選擇甜度
 */
const selectSugarLevel = (level: SugarLevel): void => {
  specStore.setSugarLevel(level)
}
</script>

<template>
  <div class="drink-options">
    <!-- 溫度選擇 -->
    <div class="option-group">
      <div class="option-label">溫度</div>
      <div class="option-buttons temp-buttons">
        <button
          v-for="temp in temperatureOptions"
          :key="temp"
          :class="['option-btn', { active: currentTemp === temp }]"
          v-bind="createTouchHandlers(() => selectTemperature(temp))"
        >
          {{ temp }}
        </button>
      </div>
    </div>

    <!-- 冰塊選擇（僅當溫度為「冰」時顯示） -->
    <div v-if="showIceLevel" class="option-group">
      <div class="option-label">冰塊</div>
      <div class="option-buttons ice-buttons">
        <button
          v-for="level in iceLevelOptions"
          :key="level"
          :class="['option-btn', { active: currentIceLevel === level }]"
          v-bind="createTouchHandlers(() => selectIceLevel(level))"
        >
          {{ level }}
        </button>
      </div>
    </div>

    <!-- 甜度選擇（啤酒除外） -->
    <div v-if="showSugarLevel" class="option-group">
      <div class="option-label">甜度</div>
      <div class="option-buttons sugar-buttons">
        <button
          v-for="level in sugarLevelOptions"
          :key="level"
          :class="['option-btn', { active: currentSugarLevel === level }]"
          v-bind="createTouchHandlers(() => selectSugarLevel(level))"
        >
          {{ level }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.drink-options {
  margin-bottom: 16px;
}

.option-group {
  margin-bottom: 12px;
}

.option-group:last-child {
  margin-bottom: 0;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.option-buttons {
  display: grid;
  gap: 8px;
}

.temp-buttons {
  grid-template-columns: repeat(2, 1fr);
}

.ice-buttons {
  grid-template-columns: repeat(3, 1fr);
}

.sugar-buttons {
  grid-template-columns: repeat(5, 1fr);
}

.option-btn {
  padding: 10px 0;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  color: var(--text-dark);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.option-btn.active {
  background-color: var(--primary-color);
  color: #fff;
  border-color: var(--primary-color);
}

.option-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .option-group {
    margin-bottom: 16px;
  }

  .option-buttons {
    gap: 12px;
  }

  .option-btn {
    padding: 12px 0;
    font-size: 15px;
  }
}
</style>
