/**
 * 清除指定路徑的頁面快取（SWR / route cache）
 *
 * 用法（呼叫端 IP 必須在白名單內，見 shared/utils/cacheClearWhitelist.ts）：
 *   POST /api/cache/clear/                   → 清首頁
 *   POST /api/cache/clear/about              → 清 /about
 *   POST /api/cache/clear/events/concert     → 清單一動態頁
 *   POST /api/cache/clear/events/*           → 清 /events 底下所有子頁
 */
export default defineEventHandler(async (event) => {
    const { logInfo, logError } = useLogs()

    try {
        const ip = assertCacheClearAllowed(event)

        const rawPath = (getRouterParam(event, 'path') ?? '').trim()
        const targetPath = '/' + rawPath

        const cleared = await clearRouteCacheByPath(targetPath)

        cleared.forEach((k) => {
            const display = k.replace('nitro:routes:_:', '')
            logInfo(`[Cache Clear] ${ip} → ${targetPath} → ${display}`)
        })

        return {
            success: true,
            path: targetPath,
            cleared: cleared.length,
            keys: cleared,
        }
    } catch (error: any) {
        logError('cache-clear', {}, 0, error.statusCode || 500, 'POST', error.message)
        throw createError({
            statusCode: error.statusCode || 500,
            message: error.message || '清除快取時發生錯誤',
        })
    }
})
