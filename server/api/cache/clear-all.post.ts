/**
 * 清除所有頁面快取（SWR / route cache）
 *
 * 用法（呼叫端 IP 必須在白名單內）：
 *   POST /api/cache/clear-all
 */
export default defineEventHandler(async (event) => {
    const { logInfo, logError } = useLogs()

    try {
        const ip = assertCacheClearAllowed(event)

        const keys = await clearAllRouteCache()

        logInfo(`[Cache Clear All] ${ip} → cleared ${keys.length} keys`)

        return {
            success: true,
            cleared: keys.length,
            keys,
        }
    } catch (error: any) {
        logError('cache-clear-all', {}, 0, error.statusCode || 500, 'POST', error.message)
        throw createError({
            statusCode: error.statusCode || 500,
            message: error.message || '清除全部快取時發生錯誤',
        })
    }
})
