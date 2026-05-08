<template>
    <div class="page-about">
        <div class="container">
            <h1>
                ABOUT
            </h1>
        </div>
        <Footer />
    </div>
</template>
<script setup>
    useHead({
        title: 'About',
    })
</script>
<style lang="scss">
$class-name: page-about;
.#{$class-name} {
    h1 {
        @include typo('display_80');
        color: var(--color-ketchup-red);
        margin-bottom: 100vh;
    }
}
</style>
