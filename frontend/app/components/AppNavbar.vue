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
  <nav class="navbar navbar-expand-md fixed-top navbar-light bg-white shadow-sm col-md-12">
    <div class="container">
      <NuxtLink to="/" class="logo-link" @click="closeMenu">
        <img
          :src="logoHover ? '/storage/site-img/adminlogo.svg' : '/storage/site-img/logo.svg'"
          height="30px"
          alt="Musiclist logo"
          @mouseenter="logoHover = true"
          @mouseleave="logoHover = false"
        >
      </NuxtLink>

      <ul class="mx-auto site-name">
        MUSICLIST
      </ul>

      <button
        class="navbar-toggler"
        type="button"
        aria-controls="site-links"
        :aria-expanded="menuOpen"
        aria-label="Toggle navigation"
        @click="menuOpen = !menuOpen"
      >
        <span class="navbar-toggler-icon" />
      </button>

      <div id="site-links" class="collapse navbar-collapse" :class="{ show: menuOpen }">
        <ul class="navbar-nav mr-auto" />

        <ul class="navbar-nav ml-auto">
          <li v-for="link in links" :key="link.to" class="nav-item">
            <NuxtLink
              :to="link.to"
              class="nav-link"
              :class="{ 'active-link': isActive(link.to) }"
              @click="closeMenu"
            >
              {{ link.label }}
            </NuxtLink>
          </li>

          <li id="donate" class="nav-item">
            <NuxtLink to="/donate" class="nav-link" @click="closeMenu">
              Donate <span id="donate-heart">&hearts;</span>
            </NuxtLink>
          </li>

          <li
            id="cart"
            class="nav-item"
            :class="cart.count > 0 ? 'cart' : 'hideCart'"
          >
            <button
              type="button"
              class="inner-cart"
              :aria-label="`Open cart, ${cart.count} items`"
              @click="cartOpen = true"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                <path d="M4.4160156 1.9960938L1.0039062 2.0136719L1.0136719 4.0136719L3.0839844 4.0039062L6.3789062 11.908203L5.1816406 13.822266C4.3432852 15.161017 5.3626785 17 6.9414062 17L19 17L19 15L6.9414062 15C6.8301342 15 6.8173041 14.978071 6.8769531 14.882812L8.0527344 13L15.521484 13C16.247484 13 16.917531 12.605703 17.269531 11.970703L20.871094 5.484375C21.242094 4.818375 20.760047 4 19.998047 4L5.25 4L4.4160156 1.9960938 z M 7 18 A 2 2 0 0 0 5 20 A 2 2 0 0 0 7 22 A 2 2 0 0 0 9 20 A 2 2 0 0 0 7 18 z M 17 18 A 2 2 0 0 0 15 20 A 2 2 0 0 0 17 22 A 2 2 0 0 0 19 20 A 2 2 0 0 0 17 18 z" fill="#FFFFFF" />
              </svg>
              <span class="cart-items">{{ cart.count }}</span>
            </button>
          </li>
        </ul>
      </div>
    </div>

    <CartModal v-model:open="cartOpen" />
  </nav>
</template>

<style scoped>
.hideCart {
  display: none;
}

.cart {
  position: fixed;
  top: 100px;
  right: 0;
}

.cart-items {
  font-size: 0.4rem;
  position: absolute;
  top: 5px;
  right: 5px;
  background-color: #2a62bc;
  padding: 3px 6px;
  border-radius: 50%;
}

.inner-cart {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 40px;
  width: 40px;
  padding: 5px 8px;
  border: 0;
  background-color: orangered;
  color: white;
  border-bottom-left-radius: 10%;
  border-top-left-radius: 10%;
  transition: 0.3s ease-in-out;
}

.inner-cart svg {
  transition: 0.5ms ease-in-out;
}

.inner-cart:hover {
  background-color: #ff4500cc;
}

.logo-link img {
  display: inherit !important;
  height: inherit;
}

.active-link {
  border-bottom: 2px solid #152238;
  font-weight: bold;
  color: black !important;
}

.nav-item:hover {
  border-bottom: 2px solid #15223822;
}

#donate:hover {
  border-bottom: none;
}

#donate-heart {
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

#donate {
  background-color: orangered;
  border-radius: 20px;
  width: 100px;
  display: flex;
  justify-content: center;
}

#donate .nav-link {
  color: white;
}

.nav-item {
  list-style: none;
}

.nav-link {
  text-decoration: none;
  cursor: pointer;
}

@media (max-width: 760px) {
  .cart {
    top: 74px;
  }

  #donate {
    width: 100%;
  }
}
</style>
