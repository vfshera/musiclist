<script setup lang="ts">
const route = useRoute();
const { clear } = useUserSession();

const links = [
  { label: "Dashboard", to: "/admin", icon: "fa fa-laptop" },
  { label: "Blog", to: "/admin/blogs", icon: "ti-comments" },
  { label: "Gallery", to: "/admin/gallery", icon: "ti-image" },
  { label: "Drumkits", to: "/admin/drumkits", icon: "fas fa-drum" },
  { label: "Beats", to: "/admin/beats", icon: "ti-headphone" },
  { label: "Info", to: "/info", icon: "ti-info-alt" },
];

function isActive(to: string) {
  if (to === "/admin") return route.path === "/admin";
  return route.path === to || route.path.startsWith(`${to}/`);
}

async function logout() {
  await clear();
  await navigateTo("/login");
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
