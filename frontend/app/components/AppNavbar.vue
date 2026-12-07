<script setup lang="ts">
const cart = useCartStore();
const route = useRoute();
const cartOpen = ref(false);
const menuOpen = ref(false);
const logoHover = ref(false);

const links = [
  { label: "Home", to: "/#hero" },
  { label: "Beats", to: "/#beats" },
  { label: "Drumkits", to: "/#drumkits" },
  { label: "Blog", to: "/#front-blogs" },
  { label: "Gallery", to: "/#gallery" },
  { label: "Contact", to: "/#contact" },
];

const isHome = computed(() => route.path === "/");

function isActive(hash: string) {
  if (!isHome.value) return false;
  if (hash === "/#hero") return route.hash === "" || route.hash === "#hero";
  return route.hash === hash.slice(1);
}

function closeMenu() {
  menuOpen.value = false;
}

watch(
  () => route.fullPath,
  () => closeMenu(),
);
</script>

<template>
  <nav
    aria-label="Main"
    class="fixed inset-x-0 top-0 z-[1030] flex flex-wrap items-center justify-between bg-white px-4 py-2 shadow-[0_0.125rem_0.25rem_rgba(0,0,0,0.075)] md:flex-nowrap md:justify-start"
  >
    <AppContainer
      class="flex flex-wrap items-center justify-between md:flex-nowrap max-md:px-0"
    >
      <NuxtLink to="/" class="block" @click="closeMenu">
        <img
          :src="logoHover ? '/storage/site-img/adminlogo.svg' : '/storage/site-img/logo.svg'"
          alt="Musiclist logo"
          width="105"
          height="30"
          class="h-[30px] w-auto max-[524px]:h-[25px]"
          @mouseenter="logoHover = true"
          @mouseleave="logoHover = false"
        >
      </NuxtLink>

      <span class="mx-auto hidden text-base max-[761px]:block">
        MUSICLIST
      </span>

      <button
        type="button"
        aria-controls="site-links"
        :aria-expanded="menuOpen"
        aria-label="Toggle navigation"
        class="cursor-pointer border-0 bg-transparent p-[4px_12px] max-[524px]:p-0 md:hidden"
        @click="menuOpen = !menuOpen"
      >
        <Icon name="lucide:menu" size="30" class="text-[#152238]" />
      </button>

      <div
        id="site-links"
        class="basis-full grow md:flex md:basis-auto md:items-center"
        :class="menuOpen ? 'block' : 'hidden'"
      >
        <ul class="m-0 flex list-none flex-col p-0 md:ml-auto md:flex-row">
          <li
            v-for="link in links"
            :key="link.to"
            class="max-[524px]:flex max-[524px]:justify-center"
          >
            <NuxtLink
              :to="link.to"
              :aria-current="isActive(link.to) ? 'page' : undefined"
              class="block border-b-2 px-2 py-2 text-sm leading-[1.7] no-underline transition-colors duration-[400ms] max-md:px-0"
              :class="isActive(link.to)
                ? 'border-[#152238] font-bold text-black hover:border-[#152238] hover:text-black'
                : 'border-transparent text-black/50 hover:border-[#15223822] hover:text-black/70'"
              @click="closeMenu"
            >
              {{ link.label }}
            </NuxtLink>
          </li>

          <li
            class="flex w-[100px] justify-center rounded-[20px] bg-accent max-[760px]:w-full max-[524px]:bg-white"
          >
            <NuxtLink
              to="/donate"
              class="px-2 py-2 text-sm leading-[1.7] text-white no-underline transition-colors duration-[400ms] hover:text-white max-md:px-0 max-[524px]:font-bold max-[524px]:text-accent max-[524px]:hover:text-accent"
              @click="closeMenu"
            >
              Donate <span class="heart">&hearts;</span>
            </NuxtLink>
          </li>

          <ClientOnly>
            <li
              v-if="cart.count > 0"
              class="fixed top-[100px] right-0 max-[761px]:top-[74px] max-[524px]:static max-[524px]:flex max-[524px]:justify-center"
            >
              <button
                type="button"
                :aria-label="`Open cart, ${cart.count} items`"
                class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-l-[10%] border-0 bg-accent px-2 py-[5px] text-white transition-colors duration-300 hover:bg-accent/80 max-[524px]:w-[90vw] max-[524px]:rounded-none max-[524px]:p-0"
                @click="cartOpen = true"
              >
                <Icon name="mdi:cart" class="text-2xl max-[524px]:text-[30px]" />
                <span
                  class="absolute top-[5px] right-[5px] rounded-full bg-[#2a62bc] px-[6px] py-[3px] text-[0.4rem] max-[524px]:static max-[524px]:bg-transparent max-[524px]:text-[1.2rem] max-[524px]:after:text-[0.8rem] max-[524px]:after:content-['_Item(s)']"
                >{{ cart.count }}</span>
              </button>
            </li>
          </ClientOnly>
        </ul>
      </div>
    </AppContainer>

    <CartModal v-model:open="cartOpen" />
  </nav>
</template>

<style scoped>
/* scoped-exception: donate heart pulse */
.heart {
  animation: pulse 1000ms linear infinite;
}

@keyframes pulse {
  0% {
    opacity: 0.99;
  }
  70% {
    opacity: 0.5;
  }
  100% {
    opacity: 0.2;
  }
}
</style>
