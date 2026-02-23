<!--
  新增菜單品項 Modal
  輸入品項資訊 + 初始庫存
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
            <h3>➕ 新增菜單品項</h3>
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
                  placeholder="例如：椒鹽雞排"
                  :rules="[{ required: true, message: '請輸入品項名稱' }]"
                />

                <van-field
                  v-model="formData.category"
                  name="category"
                  label="分類"
                  placeholder="選擇分類"
                  readonly
                  :rules="[{ required: true, message: '請選擇分類' }]"
                  @click="showCategoryPicker = true"
                />

                <van-field
                  v-model="formData.price"
                  name="price"
                  type="number"
                  label="價格"
                  placeholder="例如：50"
                  :rules="[
                    { required: true, message: '請輸入價格' },
                    { pattern: /^\d+$/, message: '請輸入正整數' }
                  ]"
                >
                  <template #button>
                    <span>元</span>
                  </template>
                </van-field>

                <van-field
                  v-model="formData.icon"
                  name="icon"
                  label="圖示"
                  placeholder="例如：🍗"
                  :rules="[{ required: true, message: '請輸入圖示（emoji）' }]"
                />

                <van-field
                  v-model="formData.desc"
                  name="desc"
                  label="描述"
                  type="textarea"
                  placeholder="例如：酥脆椒鹽雞排"
                  maxlength="50"
                  show-word-limit
                />
              </van-cell-group>

              <!-- 庫存設定 -->
              <van-cell-group title="庫存設定">
                <van-field
                  v-model="formData.initialStock"
                  name="initialStock"
                  type="number"
                  label="初始庫存"
                  placeholder="例如：100"
                  :rules="[
                    { required: true, message: '請輸入初始庫存' },
                    { pattern: /^\d+$/, message: '請輸入正整數' }
                  ]"
                />

                <van-field
                  v-model="formData.unit"
                  name="unit"
                  label="單位"
                  placeholder="選擇單位"
                  readonly
                  :rules="[{ required: true, message: '請選擇單位' }]"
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
                  新增品項
                </van-button>
              </div>
            </van-form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- 分類選擇器 -->
  <van-popup
    v-model:show="showCategoryPicker"
    position="bottom"
    teleport="body"
    :style="{ zIndex: 3000 }"
  >
    <van-picker
      :columns="categoryColumns"
      @confirm="onCategoryConfirm"
      @cancel="showCategoryPicker = false"
    />
  </van-popup>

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
import { ref, computed } from 'vue'
import { showToast } from 'vant'
import { addMenuItem } from '@/services/MenuService'
import { useConfigStore } from '@/stores'
import type { InventoryUnit } from '@/types'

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

const configStore = useConfigStore()
const loading = ref(false)

// 表單資料
const formData = ref({
  name: '',
  category: '',
  price: '',
  icon: '',
  desc: '',
  initialStock: '',
  unit: '',
  safeStock: ''
})

// 分類選項
const categoryColumns = [
  { text: '🐂 牛肉', value: 'beef' },
  { text: '🐖 豬肉', value: 'pork' },
  { text: '🐔 雞肉', value: 'chicken' },
  { text: '🥬 蔬菜', value: 'vegetable' },
  { text: '🍢 串燒', value: 'skewer' },
  { text: '🍺 飲料', value: 'drink' }
]

// 單位選項
const unitColumns = [
  { text: '串', value: '串' },
  { text: '瓶', value: '瓶' },
  { text: '公斤', value: '公斤' },
  { text: '份', value: '份' },
  { text: '個', value: '個' },
  { text: '盒', value: '盒' }
]

// Picker 狀態
const showCategoryPicker = ref(false)
const showUnitPicker = ref(false)

// 分類選擇確認
function onCategoryConfirm({ selectedOptions }: any): void {
  formData.value.category = selectedOptions[0].value
  showCategoryPicker.value = false
}

// 單位選擇確認
function onUnitConfirm({ selectedOptions }: any): void {
  formData.value.unit = selectedOptions[0].value
  showUnitPicker.value = false
}

// 取消
function handleCancel(): void {
  isOpen.value = false
  resetForm()
}

// 提交表單
async function handleSubmit(): Promise<void> {
  loading.value = true

  try {
    await addMenuItem({
      name: formData.value.name,
      category: formData.value.category,
      price: Number(formData.value.price),
      icon: formData.value.icon,
      desc: formData.value.desc,
      initialStock: Number(formData.value.initialStock),
      unit: formData.value.unit as InventoryUnit,
      safeStock: formData.value.safeStock ? Number(formData.value.safeStock) : undefined
    })

    // 重新載入菜單
    await configStore.loadMenuItems()

    showToast('品項新增成功')
    emit('success')
    isOpen.value = false
    resetForm()
  } catch (error) {
    console.error('新增品項失敗：', error)
    showToast('新增失敗，請重試')
  } finally {
    loading.value = false
  }
}

// 重置表單
function resetForm(): void {
  formData.value = {
    name: '',
    category: '',
    price: '',
    icon: '',
    desc: '',
    initialStock: '',
    unit: '',
    safeStock: ''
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
  margin: 0;
  font-size: 20px;
  color: #333;
  font-weight: 600;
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
