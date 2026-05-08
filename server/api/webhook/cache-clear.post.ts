/**
 * CMS / Headless 後端內容變動 webhook
 * 收到通知後，依「依賴映射表」清掉相關頁面快取
 *
 * 用法（呼叫端 IP 必須在白名單內，見 shared/utils/cacheClearWhitelist.ts）：
 *
 *   POST /api/webhook/cache-clear
 *
 * Body 依 CMS 內容類型而定：
 *
 *   Single Type（單一頁面 / 全站元件）：
 *     { "type": "single", "name": "about" }
 *     { "type": "single", "name": "header" }
 *
 *   Collection（多筆內容）：
 *     { "type": "collection", "name": "event", "slug": "concert-2026" }
 *
 *   Category（分類 taxonomy）：
 *     { "type": "category", "name": "event" }
 *
 * ─────────────────────────────────────────────────────────────────────
 * 維護重點：當網站結構改變時（首頁新增/移除某類內容區塊、
 * 新增 collection、新增 single type 等），來這個檔案更新下方對應的表
 * ─────────────────────────────────────────────────────────────────────
 */

// ════════════════════════════════════════════════════════════════════
// 1️⃣ Single Type：CMS 中「只有一份」的內容（about、header、footer 等）
// ════════════════════════════════════════════════════════════════════

const SINGLE_DEPENDENCIES: Record<string, () => string[] | '*'> = {

    // ─── 範例：單一頁面（CMS 編輯 → 清這一頁）─────────────────────
    // about: () => ['/about'],
    // contact: () => ['/contact'],
    // privacy: () => ['/privacy'],


    // ─── 範例：全站共用元件（出現在每一頁 → 全清）──────────────────
    // header: () => '*',
    // footer: () => '*',
    // site_settings: () => '*',         // 站名、logo、預設 og 等


    // ─── 範例：首頁特定區塊（banner、精選等）──────────────────────
    // homepage_banner: () => ['/'],
    // homepage_featured: () => ['/'],

}


// ════════════════════════════════════════════════════════════════════
// 2️⃣ Collection：多筆內容（event、news、product 等）
// payload 必帶 slug，可從中組合動態路徑
// ════════════════════════════════════════════════════════════════════

const COLLECTION_DEPENDENCIES: Record<string, (payload: any) => string[] | '*'> = {

    // ─── 範例：活動 ──────────────────────────────────────────────
    // 改一個 event → 清首頁（首頁有近期活動列表）
    //              + 列表頁
    //              + 該 event 的詳情頁
    // event: (p) => ['/', '/events', `/events/${p.slug}`],


    // ─── 範例：消息 ──────────────────────────────────────────────
    // news: (p) => ['/', '/news', `/news/${p.slug}`],


    // ─── 範例：作品 ──────────────────────────────────────────────
    // 假設首頁沒顯示作品 → 不用清首頁
    // work: (p) => ['/works', `/works/${p.slug}`],


    // ─── 範例：商品 ──────────────────────────────────────────────
    // product: (p) => ['/', '/products', `/products/${p.slug}`],

}


// ════════════════════════════════════════════════════════════════════
// 3️⃣ Category：分類 taxonomy
// 改分類名稱 / 排序 → 通常會影響該 collection 所有頁面（因為頁面顯示分類）
// ════════════════════════════════════════════════════════════════════

const CATEGORY_DEPENDENCIES: Record<string, () => string[] | '*'> = {

    // ─── 範例：activity 分類 ──────────────────────────────────────
    // 改 event 分類 → 清首頁、列表頁、所有詳情頁（萬用字元）
    // event: () => ['/', '/events', '/events/*'],


    // ─── 範例：news 分類 ─────────────────────────────────────────
    // news: () => ['/', '/news', '/news/*'],


    // ─── 範例：product 分類 ─────────────────────────────────────
    // product: () => ['/', '/products', '/products/*', '/category/*'],

}


// ════════════════════════════════════════════════════════════════════
// Handler
// ════════════════════════════════════════════════════════════════════

export default defineEventHandler(async (event) => {
    const { logInfo, logError } = useLogs()

    try {
        const ip = assertCacheClearAllowed(event)
        const body = await readBody(event)
        const { type, name, slug } = body ?? {}

        if (!type || !name) {
            throw createError({
                statusCode: 400,
                message: 'Missing required fields: type, name',
            })
        }

        // 依 type 找對應的依賴表
        let getTargets: ((p: any) => string[] | '*') | undefined
        let typeLabel = ''

        if (type === 'single') {
            getTargets = SINGLE_DEPENDENCIES[name]
            typeLabel = 'single'
        }
        else if (type === 'collection') {
            getTargets = COLLECTION_DEPENDENCIES[name]
            typeLabel = 'collection'
        }
        else if (type === 'category') {
            getTargets = CATEGORY_DEPENDENCIES[name]
            typeLabel = 'category'
        }
        else {
            throw createError({
                statusCode: 400,
                message: `Unknown type "${type}". Expected: single | collection | category`,
            })
        }

        // 找不到映射 → 跳過（不是錯誤，可能是還沒設定）
        if (!getTargets) {
            logInfo(`[Webhook] ${ip} → ${typeLabel} "${name}" not in dependency map, skipped`)
            return {
                success: true,
                skipped: true,
                reason: `${typeLabel} "${name}" not configured`,
                type,
                name,
            }
        }

        const targets = getTargets(body)
        let cleared: string[] = []

        if (targets === '*') {
            cleared = await clearAllRouteCache()
            logInfo(`[Webhook] ${ip} → ${typeLabel} "${name}" CLEAR ALL (${cleared.length} keys)`)
        }
        else {
            for (const path of targets) {
                const result = await clearRouteCacheByPath(path)
                cleared.push(...result)
            }
            logInfo(`[Webhook] ${ip} → ${typeLabel} "${name}" cleared ${cleared.length} keys (${targets.join(', ')})`)
        }

        return {
            success: true,
            type,
            name,
            slug,
            targets,
            cleared: cleared.length,
            keys: cleared,
        }
    }
    catch (error: any) {
        logError('webhook-cache-clear', {}, 0, error.statusCode || 500, 'POST', error.message)
        throw createError({
            statusCode: error.statusCode || 500,
            message: error.message || 'Webhook 清快取失敗',
        })
    }
})
