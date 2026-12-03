<script setup lang="ts">
const auth = useAuthStore()
const route = useRoute()

const links = [
  { label: 'Dashboard', to: '/home', icon: 'fa fa-laptop' },
  { label: 'Blog', to: '/blogs', icon: 'ti-comments' },
  { label: 'Gallery', to: '/gallery', icon: 'ti-image' },
  { label: 'Drumkits', to: '/drumkits', icon: 'fas fa-drum' },
  { label: 'Beats', to: '/beats', icon: 'ti-headphone' },
  { label: 'Info', to: '/info', icon: 'ti-info-alt' },
]

function isActive(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}

async function logout() {
  await auth.logout()
  await navigateTo('/')
}
</script>

<template>
  <nav class="navbar navbar-expand-sm navbar-default">
    <div id="main-menu" class="main-menu collapse navbar-collapse">
      <ul class="nav navbar-nav">
        <li
          v-for="link in links"
          :key="link.to"
          :class="{ 'selected-menu': isActive(link.to) }"
        >
          <NuxtLink :to="link.to">
            <i class="menu-icon" :class="link.icon" />{{ link.label }}
          </NuxtLink>
        </li>

        <li class="logout-btn">
          <button type="button" class="logout-link" @click="logout">
            <i class="menu-icon ti-arrow-circle-right" />Logout
          </button>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped>
.logout-link {
  display: block;
  padding: 1rem 1.5rem;
  color: orangered;
  background: transparent;
  border: 0;
  text-align: left;
  width: 100%;
}

.logout-link i {
  color: orangered;
}
</style>
