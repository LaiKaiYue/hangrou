<!--
  空購物車狀態
  當購物車為空時顯示
-->
<template>
  <div class="empty-cart">
    <div class="empty-icon">🛒</div>
    <p class="empty-text">購物車是空的</p>
    <p class="empty-hint">點選商品開始點餐</p>
  </div>
</template>

<style scoped>
.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  opacity: 0.3;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  font-weight: 500;
  color: #666;
  margin: 0 0 8px 0;
}

.empty-hint {
  font-size: 14px;
  color: #999;
  margin: 0;
}

/* 響應式設計 */
@media (max-width: 968px) {
  .empty-icon {
    font-size: 48px;
  }

  .empty-text {
    font-size: 16px;
  }

  .empty-hint {
    font-size: 13px;
  }
}
</style>
