<script setup lang="ts">
import { site } from "#shared/site";

useHead({
  title: "Login",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-[#111] p-8">
    <NuxtLink
      to="/"
      class="mb-8"
    >
      <img
        class="h-20"
        :src="site.logo"
        :alt="`${site.name} logo`"
      >
    </NuxtLink>
    <main class="w-full max-w-[420px]">
      <slot />
    </main>
  </div>
</template>
