<template>
    <div class="page-error">
        <Header />
        <main data-scroll-container>
            <div class="container">
                <h1>
                    {{ error.statusCode }}<br>
                    {{ error.message.split(':')[0] }}
                </h1>
            </div>
            <Footer />
        </main>
    </div>
</template>
<script setup>
    const props = defineProps({
        error: {
            type: Object,
            required: true,
        },
    })

    useHead({
        title: props.error.statusCode,
    })
</script>
<style lang="scss">
$class-name: page-error;
.#{$class-name} {
    h1 {
        @include typo('display_80');
        color: var(--color-ketchup-red);
        margin-bottom: 100vh;
    }
}
</style>
