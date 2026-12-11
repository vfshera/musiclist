<script setup lang="ts">
defineProps<{ username: string }>();
</script>

<template>
  <header class="flex h-[60px] items-center justify-between border-b border-[#e6e8eb] bg-white px-5">
    <div class="flex items-center">
      <NuxtLink
        class="inline-flex items-center gap-2 text-sm font-bold tracking-[0.08em] text-[#111] no-underline"
        to="/admin"
      >
        <img
          src="/storage/site-img/adminlogo.svg"
          height="30"
          alt="Musiclist admin logo"
          class="h-[30px] w-auto"
        >
        <span>ADMIN</span>
      </NuxtLink>
    </div>
    <div class="flex items-center gap-3">
      <span class="text-sm text-[#444]">{{ username }}</span>
    </div>
  </header>
</template>
