/**
 * 清除頁面快取的共用工具
 * 給 server/api/cache/* 與 webhook 共用
 */

/**
 * 把 URL 路徑轉成 storage key 的 path 格式
 *   '/'                 → ':index'
 *   '/about'            → ':about'
 *   '/events/concert'   → ':events:concert'
 */
function pathToKey(path: string): string {
    const cleaned = path.replace(/\/$/, '').replace(/^\//, '')
    return cleaned ? ':' + cleaned.replace(/\//g, ':') : ':index'
}

/**
 * 清除指定路徑的頁面快取
 *
 * @param path 路徑，可帶尾端 * 表示萬用字元（如 '/events/*' 清所有子頁）
 * @returns 被清掉的 key 陣列
 */
export async function clearRouteCacheByPath(path: string): Promise<string[]> {
    const isWildcard = path.endsWith('*')
    const cleanPath = path.replace(/\*$/, '')
    const keyPath = pathToKey(cleanPath)

    const storage = useStorage('cache')
    const allKeys = await storage.getKeys('nitro:routes')
    const cleared: string[] = []

    for (const k of allKeys) {
        // key 範例：nitro:routes:_:events:concert.{hash}
        const tail = k.replace('nitro:routes:_', '')

        const matched = isWildcard
            ? tail.startsWith(keyPath) // 萬用字元：前綴匹配
            : tail === keyPath || tail.startsWith(`${keyPath}.`) // 精確或帶 hash

        if (matched) {
            await storage.removeItem(k)
            cleared.push(k)
        }
    }

    return cleared
}

/**
 * 清除全部頁面快取
 */
export async function clearAllRouteCache(): Promise<string[]> {
    const storage = useStorage('cache')
    const keys = await storage.getKeys('nitro:routes')
    for (const k of keys) {
        await storage.removeItem(k)
    }
    return keys
}
