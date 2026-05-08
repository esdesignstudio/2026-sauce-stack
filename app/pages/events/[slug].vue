<template>
    <div class="page-events">
        <div class="container">
            <h1>
                EVENTS
            </h1>
        </div>
        <Footer />
    </div>
</template>
<script setup>
    useHead({
        title: 'Events',
    })
</script>
<style lang="scss">
$class-name: page-events;
.#{$class-name} {
    h1 {
        @include typo('display_80');
        color: var(--color-ketchup-red);
        margin-bottom: 100vh;
    }
}
</style>
