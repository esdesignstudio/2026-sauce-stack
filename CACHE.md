# 快取機制與 Webhook 串接文件

> 本文件說明此 Nuxt 網站前台的快取機制，以及後端 / CMS 如何透過 webhook 觸發清快取。

---

## 一、為什麼需要清快取

前台網站開啟了 **SWR（Stale-While-Revalidate）快取**：頁面被使用者第一次訪問後，會被前台 server 暫存，之後的訪客直接拿快取的版本（不會重新打你的後端 API）。

這帶來的好處：
- ✅ 大流量時不會把後端打爆
- ✅ 頁面回應極快（ms 級）
- ✅ 後端 API 呼叫量大幅減少

但也帶來一個問題：
- ❗ 後端內容更新後，**前台不會自動知道**，仍然顯示舊版本

**所以**：當你在 CMS 編輯內容後，需要打一個 webhook 通知前台「這個東西更新了，請清掉相關快取」。

---

## 二、Webhook Endpoint

### 基本資訊
```
URL:    https://{your-domain}/api/webhook/cache-clear
Method: POST
Header: Content-Type: application/json
Body:   依內容類型，見下方
```

### 認證機制：IP 白名單

前台會檢查發起請求的 IP 是否在白名單內，**不在白名單會回 403 Forbidden**。

**請告知前端工程師你的後端 / CMS 出口 IP**，他們會加進白名單。

如果你的 CMS 部署在多台機器或雲服務（IP 不固定），請告知前端，會改用 token 認證或其他方式。

---

## 三、三種內容類型

CMS 內容分三類，每類發 webhook 的 body 格式不同：

### 1. Single Type（單一內容）

「整個 CMS 只有一份」的內容，例如：
- `/about` 頁面
- `/contact` 頁面
- `header`、`footer` 全站元件
- `site_settings` 站名、Logo、預設 og 等

**Body 格式：**
```json
{
    "type": "single",
    "name": "about"
}
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `type` | ✅ | 固定字串 `"single"` |
| `name` | ✅ | CMS 中此 single type 的識別名稱（如 `about`、`header`） |

---

### 2. Collection（多筆內容）

「同類型有很多筆」的內容，例如：
- 活動 `event`
- 消息 `news`
- 商品 `product`
- 作品 `work`

**Body 格式：**
```json
{
    "type": "collection",
    "name": "event",
    "slug": "concert-2026"
}
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `type` | ✅ | 固定字串 `"collection"` |
| `name` | ✅ | Collection 名稱（如 `event`、`news`） |
| `slug` | ✅ | 該筆內容的 URL slug（前台用此組詳情頁路徑） |

---

### 3. Category（分類 Taxonomy）

某個 collection 的「分類」維度，例如：
- 活動分類（音樂、戲劇、舞蹈）
- 消息分類（公告、報導、活動花絮）

當分類本身被編輯（改名、調順序、新增、刪除）時觸發。

**Body 格式：**
```json
{
    "type": "category",
    "name": "event"
}
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `type` | ✅ | 固定字串 `"category"` |
| `name` | ✅ | 該分類所屬的 collection 名稱（不是分類本身的 slug） |

> 💡 為什麼 name 是 collection 名稱？
> 因為改一個分類通常會影響整個 collection 的所有頁面（列表、詳情都顯示分類標籤）。所以前台是以「整個 event 系列」為單位清快取，而不是某個特定分類。

---

## 四、何時要打 Webhook

### Single Type
- ✅ 內容更新（標題、內文、圖片改動）
- ✅ 設定變更（site_settings 改了 logo 或 og 預設值）

### Collection
- ✅ 新增一筆內容（且發布狀態 = published）
- ✅ 編輯一筆已發布的內容
- ✅ 刪除 / 取消發布一筆內容
- ❌ 草稿狀態的編輯（不會在前台顯示，不必清）

### Category
- ✅ 新增分類
- ✅ 編輯分類（改名、改順序）
- ✅ 刪除分類

### 不需要打的情況
- ❌ 編輯後台使用者帳號
- ❌ 編輯後台權限
- ❌ 任何不會顯示在前台的內容

---

## 五、回應格式

### 成功（200）
```json
{
    "success": true,
    "type": "collection",
    "name": "event",
    "slug": "concert-2026",
    "targets": ["/", "/events", "/events/concert-2026"],
    "cleared": 3,
    "keys": ["nitro:routes:_:index.abc", "..."]
}
```

| 欄位 | 說明 |
|---|---|
| `success` | 永遠 true（失敗會回非 2xx） |
| `targets` | 此次嘗試清的路徑列表 |
| `cleared` | 實際清掉的快取筆數 |
| `keys` | 被清掉的內部 storage key（除錯用） |

### 跳過（200，但 skipped: true）
```json
{
    "success": true,
    "skipped": true,
    "reason": "collection \"undefined-model\" not configured",
    "type": "collection",
    "name": "undefined-model"
}
```

當你打的 `name` 在前台的依賴映射表中沒設定時，前台會回這種訊息。**這不算錯誤**，可能：
- 該內容類型還沒上線到網站
- 前端還沒設定該類型的依賴

請與前端工程師確認是否要加入。

### 失敗

| 狀態碼 | 原因 |
|---|---|
| **400** | 缺少 `type` 或 `name` 欄位、或 `type` 不是 `single` / `collection` / `category` |
| **403** | IP 不在白名單 |
| **500** | 前台內部錯誤（極少發生） |

---

## 六、串接範例

### Strapi
1. 進 Strapi 後台 → Settings → Webhooks → Create new webhook
2. URL: `https://yourdomain.com/api/webhook/cache-clear`
3. Events: 勾選 `entry.publish`、`entry.update`、`entry.unpublish`
4. ⚠️ Strapi 預設 webhook body 不是我們要的格式，需要在 lifecycle hook 裡自訂：

```js
// src/api/event/content-types/event/lifecycles.js
module.exports = {
    async afterUpdate(event) {
        const entry = event.result
        await fetch('https://yourdomain.com/api/webhook/cache-clear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'collection',
                name: 'event',
                slug: entry.slug,
            }),
        })
    },
    async afterCreate(event) { /* 同上 */ },
    async afterDelete(event) { /* 同上 */ },
}
```

### Sanity
類似邏輯，在 Sanity Studio 用 GROQ webhook。

### 自架 CMS
直接在你儲存資料的地方加一段：
```js
// 假 code
async function saveEvent(data) {
    await db.events.update(data)
    await fetch('https://yourdomain.com/api/webhook/cache-clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: 'collection',
            name: 'event',
            slug: data.slug,
        }),
    })
}
```

---

## 七、測試指令

可以用 curl 直接測試，前台會回應結果：

```bash
# Single
curl -X POST https://yourdomain.com/api/webhook/cache-clear \
    -H "Content-Type: application/json" \
    -d '{"type":"single","name":"about"}'

# Collection
curl -X POST https://yourdomain.com/api/webhook/cache-clear \
    -H "Content-Type: application/json" \
    -d '{"type":"collection","name":"event","slug":"concert-2026"}'

# Category
curl -X POST https://yourdomain.com/api/webhook/cache-clear \
    -H "Content-Type: application/json" \
    -d '{"type":"category","name":"event"}'
```

---

## 八、常見問題

### Q1：CMS 編輯後多久會在前台看到變化？
打 webhook 後**幾乎立即**（下一個訪客觸發 SSR，約幾百毫秒）。如果忘了打 webhook，最多等到 `routeRules` 設的 TTL 過期（看前端設定，可能是永久不過期）。

### Q2：webhook 失敗會怎樣？
前台不會主動 retry，**請務必在你的 CMS 加 retry 機制**（例如失敗後重試 3 次、5 次間隔）。否則該次更新就不會反映到前台。

### Q3：可以一次打多筆嗎？
目前 webhook 一次只處理一筆。批次操作請後端發多次 request（例如批次匯入 100 筆 event 就發 100 次 webhook）。

### Q4：要等回應再做下一步嗎？
**不建議**。webhook 對你的 CMS 來說是 fire-and-forget，**非同步**發出後不要 block 你的儲存流程，避免前台慢時拖慢 CMS。

### Q5：開發環境怎麼測試？
請前端開個區域網路 / VPN / ngrok，把你的本機 IP 加進白名單即可。或開發階段前端會暫時把白名單設 `'*'`。

### Q6：`name` 對應的字串要和前端對齊嗎？
**對**。前端的依賴映射表用這個 `name` 當 key 找對應頁面。所以 CMS 那邊用什麼名字，要和前端工程師同步。建議命名規範：
- 全小寫
- 用底線或連字號分隔（一致即可）
- 例：`event`、`news`、`site_settings`、`homepage_banner`

---

## 九、聯絡方式

| 問題類型 | 聯絡 |
|---|---|
| 不確定該打哪種 type | 前端工程師 |
| 收到 403（白名單問題） | 前端工程師 |
| 收到 200 但 skipped | 前端工程師（確認 name 是否要加映射） |
| webhook 整體串接設計 | 前端 / 全端工程師 |
| 後端 webhook 發送邏輯 | 後端工程師（你自己 😅） |
