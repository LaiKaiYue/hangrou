# 🚀 GitHub Pages 部署步驟

## 前置準備

✅ Git 已初始化
✅ 代碼已提交
✅ 準備推送到 GitHub

---

## 📋 部署步驟

### 第 1 步：在 GitHub 創建新倉庫

1. **訪問 GitHub**：https://github.com/new

2. **填寫倉庫資訊**：
   - Repository name: `hangrou-website`
   - 設置為 **Public**（重要！）
   - ❌ 不要勾選 "Add a README file"
   - ❌ 不要勾選 "Add .gitignore"

3. **點擊** "Create repository"

---

### 第 2 步：獲取您的 GitHub 用戶名

訪問：https://github.com/settings

在左上角可以看到您的用戶名（例如：username）

---

### 第 3 步：執行部署命令

請在終端執行以下命令（**替換 YOUR_USERNAME**）：

```bash
# 1. 進入專案目錄
cd /Users/laikaiyue/Documents/Project/hangrou

# 2. 添加遠程倉庫（替換 YOUR_USERNAME 為您的 GitHub 用戶名）
git remote add origin https://github.com/YOUR_USERNAME/hangrou-website.git

# 3. 推送到 GitHub
git branch -M main
git push -u origin main
```

---

### 第 4 步：啟用 GitHub Pages

1. **訪問倉庫設置**：
   - 進入剛創建的 GitHub 倉庫
   - 點擊頂部的 **Settings** 標籤

2. **進入 Pages 設置**：
   - 在左側菜單找到 **Pages**
   - 位於 "Code and automation" 區塊中

3. **配置部署源**：
   - Source: 選擇 **Deploy from a branch**
   - Branch: 選擇 **main**
   - Folder: 選擇 **/ (root)**
   - 點擊 **Save**

4. **等待部署**（約 1-2 分鐘）
   - 頁面會顯示 "Your site is live at..."

---

### 第 5 步：訪問您的網站

網站 URL 格式：
```
https://YOUR_USERNAME.github.io/hangrou-website/
```

例如，如果用戶名是 `laikaiyue`：
```
https://laikaiyue.github.io/hangrou-website/
```

---

## 🔄 如何更新網站

修改文件後，執行：

```bash
cd /Users/laikaiyue/Documents/Project/hangrou

git add .
git commit -m "更新說明"
git push
```

GitHub Pages 會自動重新部署（約 1 分鐘）

---

## ✅ 部署檢查清單

- [ ] GitHub 倉庫已創建
- [ ] 倉庫設為 Public
- [ ] 代碼已推送到 GitHub
- [ ] GitHub Pages 已啟用
- [ ] 訪問 URL 確認網站正常

---

## 🔧 常見問題

### Q: 網頁顯示 404 錯誤？
A: 等待 2-3 分鐘讓 GitHub Pages 完成部署

### Q: 樣式沒有加載？
A: 確認 CSS 文件路徑正確，大小寫要匹配

### Q: 如何使用自定義域名？
A: 在 Pages 設置中添加 Custom Domain

### Q: 可以設為私有倉庫嗎？
A: GitHub Pro 才支持私有倉庫的 Pages，免費版需要 Public

---

## 📱 測試您的網站

部署完成後，測試以下內容：

1. **桌面瀏覽**：Chrome、Firefox
2. **手機瀏覽**：iOS Chrome、Android Chrome
3. **功能測試**：
   - [ ] 輪播 Banner 正常
   - [ ] 菜單切換正常
   - [ ] 暗黑模式切換
   - [ ] 手機版選單正常
   - [ ] 所有圖片加載

---

## 🎯 下一步

部署完成後，您可以：

1. **分享 URL** 給他人測試
2. **添加自定義域名**（可選）
3. **整合 Google Analytics**（可選）
4. **添加 Facebook Pixel**（可選）

---

**準備好了嗎？** 讓我們開始部署！

需要幫助嗎？請告訴我您的 GitHub 用戶名，我可以提供具體的命令。
