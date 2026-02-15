<!--
  規格選擇 Modal
  整合所有規格選擇子元件
-->
<script setup lang="ts">
import { computed, watch } from 'vue'
import { useCartStore, useSpecStore, useUiStore } from '@/stores'
import { useTouch } from '@/composables'
import { formatCurrency } from '@/utils/formatters'
import BaseModal from '@/components/common/BaseModal.vue'
import {
  SpicyButtons,
  SeasoningButtons,
  QuantityControl,
  ItemDiscountInput,
  DrinkOptions
} from '@/components/spec'
import type { CartItem } from '@/types'

const cartStore = useCartStore()
const specStore = useSpecStore()
const uiStore = useUiStore()
const { createTouchHandlers } = useTouch()

// 當前是否為編輯模式
const isEditMode = computed(() => uiStore.currentEditIndex >= 0)

// 當前品項
const currentItem = computed(() => specStore.currentItem)

// 是否為飲料類
const isDrink = computed(() => currentItem.value?.category === 'drink')

// 小計（原價 × 數量 - 品項折扣）
const subtotal = computed(() => {
  if (!currentItem.value) return 0
  const originalTotal = currentItem.value.price * specStore.qty
  return Math.max(0, originalTotal - specStore.itemDiscount)
})

/**
 * 關閉 Modal
 */
const closeModal = (): void => {
  uiStore.closeSpecModal()
  specStore.resetSpec()
  uiStore.setCurrentEditIndex(-1)
}

/**
 * 移除自訂標籤
 */
const removeCustomTag = (index: number): void => {
  specStore.removeCustomTag(index)
}

/**
 * 處理自訂備註輸入
 */
const handleCustomInput = (event: KeyboardEvent): void => {
  const target = event.target as HTMLInputElement
  if (event.key === 'Enter' && target.value.trim()) {
    specStore.addCustomTag(target.value.trim())
    target.value = ''
  }
}

/**
 * 確認規格
 */
const confirmSpec = (): void => {
  if (!currentItem.value) return

  const cartItem: CartItem = {
    itemId: currentItem.value.id,
    menuItem: currentItem.value,
    qty: specStore.qty,
    spicy: specStore.spicy,
    onion: specStore.onion,
    garlic: specStore.garlic,
    sauce: specStore.sauce,
    custom: [...specStore.custom],
    drinkTemp: isDrink.value ? specStore.drinkTemp : undefined,
    iceLevel: isDrink.value && specStore.drinkTemp === '冰' ? specStore.iceLevel : undefined,
    sugarLevel: isDrink.value && currentItem.value.name !== '啤酒' ? specStore.sugarLevel : undefined,
    itemDiscount: specStore.itemDiscount > 0 ? specStore.itemDiscount : undefined
  }

  if (isEditMode.value) {
    // 編輯模式：更新購物車品項
    cartStore.updateItem(uiStore.currentEditIndex, cartItem)
  } else {
    // 新增模式：加入購物車
    cartStore.addItem(cartItem)
  }

  closeModal()
}

/**
 * 監聽 Modal 開啟，初始化規格
 */
watch(() => uiStore.specModalOpen, (isOpen) => {
  if (isOpen && isEditMode.value) {
    // 編輯模式：載入現有品項規格
    const editItem = cartStore.items[uiStore.currentEditIndex]
    if (editItem) {
      specStore.setCurrentItem(editItem.menuItem)
      specStore.setQuantity(editItem.qty)
      specStore.setSpicy(editItem.spicy)
      specStore.setOnion(editItem.onion)
      specStore.setGarlic(editItem.garlic)
      specStore.setSauce(editItem.sauce)
      specStore.custom = [...editItem.custom]
      if (editItem.drinkTemp) specStore.setDrinkTemperature(editItem.drinkTemp)
      if (editItem.iceLevel) specStore.setIceLevel(editItem.iceLevel)
      if (editItem.sugarLevel) specStore.setSugarLevel(editItem.sugarLevel)
      if (editItem.itemDiscount) specStore.setItemDiscount(editItem.itemDiscount)
    }
  }
})
</script>

<template>
  <BaseModal
    :show="uiStore.specModalOpen"
    :title="isEditMode ? '編輯規格' : '選擇規格'"
    width="700px"
    @close="closeModal"
  >
    <div v-if="currentItem" class="spec-modal">
      <!-- 品項資訊 -->
      <div class="item-info">
        <div class="item-icon">{{ currentItem.icon }}</div>
        <div class="item-details">
          <h3 class="item-name">{{ currentItem.name }}</h3>
          <p class="item-desc">{{ currentItem.desc }}</p>
          <p class="item-price">NT$ {{ formatCurrency(currentItem.price) }}</p>
        </div>
      </div>

      <!-- 燒烤類規格 -->
      <template v-if="!isDrink">
        <!-- 辣度選擇 -->
        <SpicyButtons />

        <!-- 蔥蒜醬選擇 -->
        <SeasoningButtons />
      </template>

      <!-- 飲料規格 -->
      <DrinkOptions v-if="isDrink" />

      <!-- 自訂備註 -->
      <div class="spec-section">
        <div class="spec-label">📝 自訂備註</div>
        <div class="custom-tags">
          <span
            v-for="(tag, index) in specStore.custom"
            :key="index"
            class="custom-tag"
          >
            {{ tag }}
            <button
              class="tag-remove"
              v-bind="createTouchHandlers(() => removeCustomTag(index))"
            >
              ✕
            </button>
          </span>
        </div>
        <input
          type="text"
          class="custom-input"
          placeholder="輸入備註（按 Enter 新增）"
          @keydown="handleCustomInput"
        />
      </div>

      <!-- 品項折扣 -->
      <ItemDiscountInput />

      <!-- 數量調整 -->
      <QuantityControl />

      <!-- 小計顯示 -->
      <div class="subtotal-section">
        <span class="subtotal-label">小計</span>
        <span class="subtotal-value">NT$ {{ formatCurrency(subtotal) }}</span>
      </div>
    </div>

    <!-- Footer 按鈕 -->
    <template #footer>
      <div class="modal-actions">
        <button
          class="cancel-btn"
          v-bind="createTouchHandlers(closeModal)"
        >
          取消
        </button>
        <button
          class="confirm-btn"
          v-bind="createTouchHandlers(confirmSpec)"
        >
          {{ isEditMode ? '更新' : '加入購物車' }}
        </button>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.spec-modal {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 品項資訊 */
.item-info {
  display: flex;
  gap: 16px;
  padding: 16px;
  background-color: var(--gray-light);
  border-radius: 8px;
}

.item-icon {
  font-size: 48px;
  flex-shrink: 0;
}

.item-details {
  flex: 1;
}

.item-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0 0 4px 0;
}

.item-desc {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
}

.item-price {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0;
}

/* 自訂備註 */
.spec-section {
  margin-bottom: 0;
}

.spec-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.custom-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
  margin-bottom: 8px;
}

.custom-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: #e3f2fd;
  border-radius: 6px;
  font-size: 14px;
  color: #1976d2;
}

.tag-remove {
  background: none;
  border: none;
  color: #1976d2;
  cursor: pointer;
  padding: 0;
  font-size: 16px;
  line-height: 1;
  opacity: 0.7;
  -webkit-tap-highlight-color: transparent;
}

.tag-remove:hover {
  opacity: 1;
}

.tag-remove.pressed {
  transform: scale(0.9);
}

.custom-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  -webkit-user-select: text;
  user-select: text;
}

.custom-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.custom-input::placeholder {
  color: #999;
}

/* 小計區塊 */
.subtotal-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: var(--gray-light);
  border-radius: 8px;
  border-top: 2px solid var(--primary-color);
}

.subtotal-label {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
}

.subtotal-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color);
}

/* Footer 按鈕 */
.modal-actions {
  display: flex;
  gap: 12px;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 14px 0;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: none;
  -webkit-tap-highlight-color: transparent;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #666;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
}

.confirm-btn {
  background-color: var(--primary-color);
  color: #fff;
}

.confirm-btn:hover {
  background-color: var(--secondary-color);
}

.cancel-btn.pressed,
.confirm-btn.pressed {
  transform: scale(0.95);
}

/* iPad 橫屏優化 */
@media (min-width: 768px) {
  .item-icon {
    font-size: 56px;
  }

  .item-name {
    font-size: 20px;
  }

  .item-desc {
    font-size: 15px;
  }

  .item-price {
    font-size: 18px;
  }

  .subtotal-label {
    font-size: 20px;
  }

  .subtotal-value {
    font-size: 28px;
  }

  .modal-actions button {
    font-size: 17px;
    padding: 16px 0;
  }
}

/* 手機版優化 */
@media (max-width: 767px) {
  .item-icon {
    font-size: 40px;
  }

  .item-name {
    font-size: 16px;
  }

  .item-desc {
    font-size: 13px;
  }

  .item-price {
    font-size: 15px;
  }

  .subtotal-label {
    font-size: 16px;
  }

  .subtotal-value {
    font-size: 20px;
  }
}
</style>
