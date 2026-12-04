<script setup lang="ts">
defineProps<{ username: string }>();
</script>

<template>
  <header id="header" class="header">
    <div class="top-left">
      <div class="navbar-header">
        <NuxtLink class="navbar-brand" to="/admin">
          <img
            src="/storage/site-img/adminlogo.svg"
            height="30px"
            alt="Musiclist admin logo"
            class="mr-2"
          >
          ADMIN
        </NuxtLink>
      </div>
    </div>
    <div class="top-right">
      <div class="header-menu">
        <div class="username-area">
          <span>{{ username }}</span>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.top-right,
.header-menu {
  height: 100%;
}

.username-area {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
