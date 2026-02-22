# 佈屬到 Vercel 指南

您的項目已經準備好佈屬到 Vercel。以下是完成佈屬的步驟：

### 1. 提交程式碼到 GitHub
由於我們修改了結構，請先將最新的變更推送到 GitHub：
```bash
git add .
git commit -m "Build: Prepare for Vercel deployment (serverless functions & routing)"
git push
```

### 2. 在 Vercel 建立項目
1. 登入 [Vercel](https://vercel.com/)。
2. 點擊 **Add New** > **Project**。
3. 匯入您的 GitHub 倉庫 `pawspet-sgb`。

### 3. 設定環境變數 (Environment Variables)
在 Vercel 的專案設定中，請務必新增以下變數：

| 變數名稱 | 說明 |
| :--- | :--- |
| `SUPABASE_URL` | 您的 Supabase 網址 |
| `SUPABASE_ANON_KEY` | 您的 Supabase Anon Key |
| `VITE_SUPABASE_URL` | 同上 (供前端使用) |
| `VITE_SUPABASE_ANON_KEY` | 同上 (供前端使用) |

### 4. 完成佈屬
點擊 **Deploy**。Vercel 會自動辨識 Vite 與 `api/` 目錄中的 Serverless Functions。

---

### 本地開發提醒
佈屬後，您依然可以使用以下指令在本地開發：
```bash
npm run dev:full
```
我已經配置了 Vite Proxy，它會自動將本地前端的 `/api` 請求轉發到您的 Express 服務器。
