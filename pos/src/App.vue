<script setup lang="ts">
import { onMounted } from 'vue'
import { useConfigStore } from '@/stores'
import { initializeDefaultMenuItems } from '@/services/database'
import MainView from '@/views/MainView.vue'

const configStore = useConfigStore()

// 應用啟動時初始化資料並載入菜單
onMounted(async () => {
  try {
    // 首次啟動時初始化預設菜單品項
    await initializeDefaultMenuItems()
    // 載入菜單品項到 ConfigStore
    await configStore.loadMenuItems()
  } catch (error) {
    console.error('應用初始化失敗：', error)
  }
})
</script>

<template>
  <MainView />
</template>

<style>
/* 全域樣式：CSS 變數和重置 */
:root {
  /* 配色方案 */
  --primary-color: #ff6b35;
  --secondary-color: #ff8c42;
  --accent-color: #2d3436;
  --bg-color: #f5f5f5;
  --text-dark: #2d3436;
  --gray-light: #f8f9fa;

  /* 字體 */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang TC', 'Microsoft JhengHei', 'Helvetica Neue', sans-serif;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 400;

  /* 觸控優化 */
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}

/* Reset */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  background-color: var(--bg-color);
  color: var(--text-dark);
}

/* 輸入框可選取文字 */
input,
textarea {
  -webkit-user-select: text;
  user-select: text;
}

/* 按鈕預設樣式 */
button {
  font-family: inherit;
  font-size: inherit;
}

/* 觸控優化：禁止雙指縮放 */
html {
  touch-action: pan-x pan-y;
}

/* 全域 .pressed 類（觸控回饋） */
.pressed {
  transform: scale(0.95);
}
</style>
