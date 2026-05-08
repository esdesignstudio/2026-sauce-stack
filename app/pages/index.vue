<template>
    <div class="page-index">
        <div class="container">
            <h1>
                HOME
            </h1>
            <p class="page-index__time">
                Rendered at: {{ renderedAt }}
            </p>
            <pre class="page-index__data">{{ data }}</pre>
        </div>
        <Footer />
    </div>
</template>
<script setup>
    // 用 useFetch 呼叫測試 API（SSR + 快取）
    const { data } = await useFetch('https://dachshund.e-s.tw/api/single_page', {
        query: { id: 'history', lang: 'zh-TW' },
    })

    // 用來確認頁面是不是被快取
    // - 用 useState 讓時間只在 server 算一次，再透過 payload 傳到 client（避免 hydration mismatch）
    // - 每次 SSR 重新渲染才會更新；命中快取時不會變
    const renderedAt = useState('renderedAt', () => new Date().toISOString())

    useHead({
        title: 'Home',
    })
</script>
<style lang="scss">
$class-name: page-index;
.#{$class-name} {
    h1 {
        @include typo('display_80');
        color: var(--color-ketchup-red);
        margin-bottom: 2rem;
    }

    &__time {
        font-family: monospace;
        font-size: 1.4rem;
        color: var(--color-black);
        margin-bottom: 2rem;
    }

    &__data {
        font-family: monospace;
        font-size: 1.2rem;
        white-space: pre-wrap;
        word-break: break-all;
        background: var(--color-gray-2);
        padding: 1.6rem;
        border-radius: .4rem;
        margin-bottom: 100vh;
    }
}
</style>
