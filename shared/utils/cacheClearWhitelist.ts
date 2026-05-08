import { createError, getRequestIP, type H3Event } from 'h3'

/**
 * 允許呼叫快取清除 API 的 IP 白名單
 *
 * 維護方式：直接編輯下方陣列
 *
 * 支援格式：
 *   - 精確 IP：'203.0.113.42'
 *   - 萬用字元：'*'（所有 IP 通行；僅用於開發或測試）
 *
 * 注意：上 production 前請務必移除 '*'
 */
export const CACHE_CLEAR_IP_WHITELIST: string[] = [
    '127.0.0.1', // localhost
    '::1', // localhost IPv6
    '*', // ⚠️ 開發用，上線前移除

    // CMS / 後台主機
    // '203.0.113.42',

    // 其他需要呼叫清快取的服務
    // '198.51.100.10',
]

/**
 * 檢查 IP 是否在白名單
 */
export function isIpAllowed(ip: string | undefined): boolean {
    if (!ip) return false
    if (CACHE_CLEAR_IP_WHITELIST.includes('*')) return true
    return CACHE_CLEAR_IP_WHITELIST.includes(ip)
}

/**
 * 驗證請求是否來自白名單，不通過則拋 403
 * 在 server route handler 中使用
 */
export function assertCacheClearAllowed(event: H3Event) {
    const ip = getRequestIP(event, { xForwardedFor: true })
    if (!isIpAllowed(ip)) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Forbidden',
            message: `IP ${ip ?? 'unknown'} 不在快取清除白名單`,
        })
    }
    return ip
}
