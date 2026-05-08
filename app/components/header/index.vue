<template>
    <header class="header">
        <nav class="header__nav container">
            <NuxtLink class="header__logo" to="/">
                SAUCE STACK BOILERPLATE
            </NuxtLink>
            <ul class="header__menu">
                <li
                    v-for="item in menu"
                    :key="item.path"
                    class="header__menu-item"
                >
                    <NuxtLink
                        :to="item.path"
                        class="header__menu-link"
                        :class="{ '-active': route.path === item.path }"
                    >
                        {{ item.name }}
                    </NuxtLink>
                </li>
            </ul>
        </nav>
    </header>
</template>
<script setup>
    const route = useRoute()

    const menu = [
        { name: '首頁', path: '/' },
        { name: '關於', path: '/about' },
    ]
</script>
<style lang="scss">
$class-name: header;
.#{$class-name} {
    position: sticky;
    top: 0;
    z-index: 100;
    background: var(--color-white-1);

    &__nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 1.6rem;
        padding-bottom: 1.6rem;
    }

    &__logo {
        font-weight: bold;
        font-size: 2rem;
        color: var(--color-black);
    }

    &__menu {
        display: flex;
        gap: 2.4rem;

        &-link {
            color: var(--color-black);
            transition: opacity .2s;

            &:hover {
                opacity: .6;
            }

            &.-active {
                font-weight: bold;
                color: var(--color-ketchup-red);
            }
        }
    }
}
</style>
