<script setup lang="ts">
const cart = useCartStore();
const route = useRoute();
const cartOpen = ref(false);
const menuOpen = ref(false);

const primaryLinks = [
  { label: "Beats", to: "/beats", match: ["/beats", "/tracks"] },
  { label: "Kits", to: "/kits", match: ["/kits", "/soundkits", "/drumkit"] },
  { label: "Notes", to: "/notes", match: ["/notes", "/blog-posts", "/blogpost"] },
];

const menuLinks = [
  ...primaryLinks,
  { label: "Gallery", to: "/gallery", match: ["/gallery"] },
  { label: "Contact", to: "/#contact", match: [] },
];

function isActive(match: string[]) {
  return match.some(path => route.path === path || route.path.startsWith(`${path}/`));
}

function closeMenu() {
  menuOpen.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") closeMenu();
}

watch(
  () => route.fullPath,
  () => closeMenu(),
);

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-[1030] h-[60px] border-b border-white/15 bg-ink/95 backdrop-blur-md">
    <StoreContainer class="flex h-full items-center justify-between gap-4">
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center gap-3"
        aria-label="Musiclist home"
        @click="closeMenu"
      >
        <img
          src="/storage/site-img/logo.svg"
          alt="Musiclist"
          width="105"
          height="30"
          class="h-7 w-auto rounded-[3px] ring-1 ring-white/20"
        >
        <span class="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-paper/55 sm:block">
          Beats / Drumkits
        </span>
      </NuxtLink>

      <nav
        class="hidden md:block"
        aria-label="Main"
      >
        <ul class="m-0 flex list-none items-center gap-8 p-0">
          <li
            v-for="link in primaryLinks"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              :aria-current="isActive(link.match) ? 'page' : undefined"
              class="relative block py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors duration-150"
              :class="isActive(link.match)
                ? 'text-paper after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-accent'
                : 'text-paper/60 hover:text-paper'"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="flex shrink-0 items-center gap-2">
        <button
          type="button"
          class="flex h-11 items-center gap-2 border border-white/20 px-2.5 text-paper transition-colors duration-150 hover:border-accent hover:text-accent sm:px-3"
          :aria-label="`Open crate, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}`"
          @click="cartOpen = true"
        >
          <Icon
            name="lucide:shopping-bag"
            class="size-4"
            aria-hidden="true"
          />
          <span class="hidden font-mono text-[10px] font-semibold uppercase tracking-[0.14em] sm:inline">Crate</span>
          <span class="grid h-5 min-w-5 place-items-center bg-accent px-1 font-mono text-[9px] font-bold text-ink">
            <ClientOnly fallback="0">{{ cart.count }}</ClientOnly>
          </span>
        </button>

        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center border border-white/20 text-paper md:hidden"
          aria-controls="site-menu"
          :aria-expanded="menuOpen"
          :aria-label="menuOpen ? 'Close navigation' : 'Open navigation'"
          @click="menuOpen = !menuOpen"
        >
          <Icon
            :name="menuOpen ? 'lucide:x' : 'lucide:menu'"
            class="size-5"
            aria-hidden="true"
          />
        </button>
      </div>
    </StoreContainer>

    <div
      v-if="menuOpen"
      id="site-menu"
      class="absolute inset-x-0 top-full border-b border-white/15 bg-ink px-5 pb-6 pt-2 md:hidden"
    >
      <nav aria-label="Mobile">
        <ul class="m-0 list-none p-0">
          <li
            v-for="(link, index) in menuLinks"
            :key="link.to"
            class="border-b border-white/10"
          >
            <NuxtLink
              :to="link.to"
              :aria-current="isActive(link.match) ? 'page' : undefined"
              class="flex items-center justify-between py-3.5 font-display text-[1.9rem] uppercase leading-none text-paper transition-colors duration-150 hover:text-accent"
              @click="closeMenu"
            >
              {{ link.label }}
              <span class="font-mono text-[9px] tracking-[0.14em] text-smoke">
                {{ String(index + 1).padStart(2, "0") }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="mt-5 flex items-center justify-between gap-4">
        <NuxtLink
          to="/donate"
          class="font-mono text-[9px] uppercase tracking-[0.14em] text-paper/60 hover:text-paper"
          @click="closeMenu"
        >
          Donate
        </NuxtLink>
        <NuxtLink
          to="/#contact"
          class="font-mono text-[9px] uppercase tracking-[0.14em] text-paper/60 hover:text-paper"
          @click="closeMenu"
        >
          Send a brief
        </NuxtLink>
      </div>
    </div>

    <CartModal v-model:open="cartOpen" />
  </header>
</template>
