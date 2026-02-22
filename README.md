# Pawshome - 寵物領養平台

Pawshome 是一個現代化的寵物領養平台，連結了收容所與溫暖的家。本項目使用 React、Express 與 Supabase 構建，具備完整的會員系統、申請流程與管理員功能。

## 主要功能

- **會員系統**：支援註冊、登入與登出，保存個人收藏與申請紀錄。
- **寵物探索**：瀏覽各地的寵物，按類別篩選，並收藏喜愛的毛孩。
- **領養流程**：線上填寫多步驟領養申請表。
- **管理員後台**：審核領養申請，管理系統狀態。
- **通知中心**：實時更新申請狀態，發送審核預約提醒。

## 技術棧

- **Frontend**: Vite + React + Lucide Icons + Framer Motion
- **Backend**: Express.js
- **Database**: Supabase (PostgreSQL)

## 開始使用

### 1. 環境變數設定
請在根目錄建立 `.env` 檔案，並參考 `.env.example` 填入您的 Supabase 憑證：
```env
SUPABASE_URL=YOUR_SUPABASE_URL
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
PORT=3001
```

### 2. 資料庫初始化
請使用 [supabase_schema.sql](./supabase_schema.sql) 中的腳本在 Supabase SQL Editor 中執行，建立必要的資料表與初始數據。

### 3. 安裝與執行
```bash
# 安裝依賴
npm install

# 同時啟動前端與後端伺服器
npm run dev:full
```

## 開發者
由 Antigravity 輔助開發。
