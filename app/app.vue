<template>
    <main data-scroll-container>
        <Header />
        <NuxtPage />
    </main>
    <Dev />
</template>
<script setup>
    onMounted(() => {
        ESinit()
    })

    useHead({
        meta: [
            { name: 'theme-color', content: '#852A26' },
        ],
    })
</script>
<style lang="scss">
#ss-app {

}
</style>
