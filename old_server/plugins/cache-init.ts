/**
 * 伺服器啟動時的快取初始化
 * 若 CACHE_ENABLED = false，自動清空磁碟上的快取，
 * 防止舊版 build 留下的快取資料被其他機制讀取
 */

const CACHE_ENABLED = false // TODO: 重新開啟快取時改回 true

export default defineNitroPlugin(async () => {
    if (!CACHE_ENABLED) {
        try {
            const storage = useStorage('cache')
            const keys = await storage.getKeys()
            if (keys.length > 0) {
                await Promise.all(keys.map(key => storage.removeItem(key)))
                console.log(`[cache-init] CACHE_ENABLED=false，已清除 ${keys.length} 筆快取`)
            } else {
                console.log('[cache-init] CACHE_ENABLED=false，快取已是空的')
            }
        } catch (error) {
            console.error('[cache-init] 清除快取失敗:', error)
        }
    }
})
