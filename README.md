# Aero 合併產品平台（非 SPA 多頁初始版）

依據講義第 19、20 頁建立的 Jack（產品展示）與 Merry（客戶詢價 + 共用後台）合併平台。
此版本刻意 **尚未使用 SPA**，也 **未使用美化 Skill**，並保留兩個明顯的 BUG 與非 SPA 缺點作為後續重構與除錯示範。

## 技術架構
- **Frontend**: 原生 HTML / CSS / JavaScript（多頁式 MPA：`index.html`、`inquiry.html`、`admin.html`，無 Build Step）
- **Backend**: Python / FastAPI（`Router -> Service -> Repository` 分層）
- **Database**: PostgreSQL（使用 `psycopg` 讀取 `.env` 中的 `DATABASE_URL`，可接本機 PostgreSQL 或雲端 Neon）

## 啟動方式
```powershell
cd "d:\My Files\NCNU\115-1\SE\vibe coding\aero-platform-mpa\backend"
uvicorn app.main:app --reload --port 8000
```
啟動後開啟瀏覽器前往：`http://127.0.0.1:8000/index.html`

預設共用帳號：
- `jack` / `aero123`（admin）
- `merry` / `aero123`（admin）
- `guest` / `guest123`（customer）

## 刻意展示的非 SPA 缺點
1. **整頁重載與前端狀態遺失**：切換頁面時整頁重新載入（頂部黃條會顯示重載次數與時間）；在 `index.html` 設定篩選條件或加入暫存筆記、或在 `inquiry.html` 填寫表單到一半換頁，所有狀態都會消失。
2. **沒有共用 App Shell（Header / Nav 重複且風格割裂）**：Jack 頁面是藍色、Merry 頁面是綠色、後台是灰色，導覽文字也不一致，每修改一個選單項目就要改 3 個 HTML 檔。
3. **每次換頁重複重新請求共用資料**：切換頁面就必須重新載入所有 CSS/JS 與 API 資料。

## 刻意埋入的 2 個明顯 BUG
1. **BUG #1（前端試算型別錯誤）**：在 `frontend/js/inquiry.js` 的 `updateEstimate()` 中，運費 `shippingFee` 被寫成字串 `"150"`，導致 `subtotal + shippingFee` 變成字串串接（例如 `890 * 2 + "150"` 顯示成 `NT$ 1780150` 並直接寫進資料庫）。
2. **BUG #2（後端下架過濾失效）**：在 `backend/app/services/product_service.py` 的 `list_products()` 中，忘記將 `active_only` 傳遞給 `product_repo.fetch_products()`，導致管理員在 `admin.html` 將商品「設為下架」後，前台 `index.html` 與詢價頁 `inquiry.html` 依然會顯示已下架商品。
