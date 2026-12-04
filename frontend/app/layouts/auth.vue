<script setup lang="ts">
import { site } from "#shared/site";

useHead({
  title: "Login",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="auth-shell">
    <NuxtLink to="/" class="auth-shell__brand">
      <img :src="site.logo" :alt="`${site.name} logo`">
    </NuxtLink>
    <main class="auth-shell__main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.auth-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: #111;
}

.auth-shell__brand img {
  height: 80px;
  margin-bottom: 2rem;
}

.auth-shell__main {
  width: 100%;
  max-width: 420px;
}
</style>
