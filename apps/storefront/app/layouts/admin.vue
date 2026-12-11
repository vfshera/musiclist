<script setup lang="ts">
import { site } from "#shared/site";

const { user } = useUserSession();

useHead({
  title: "Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="min-h-screen bg-[#f1f4f7]">
    <div class="flex min-h-screen flex-col lg:flex-row">
      <aside class="w-full shrink-0 border-b border-[#e6e8eb] bg-white lg:w-[250px] lg:border-r lg:border-b-0">
        <div class="flex h-[60px] items-center border-b border-[#e6e8eb] px-6">
          <NuxtLink
            to="/"
            class="text-sm font-bold tracking-[0.08em] text-[#111] no-underline"
          >{{ site.name }}</NuxtLink>
        </div>
        <AdminSidebar />
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <AdminNav :username="user?.name ?? 'Admin'" />

        <main class="flex-1 p-4 md:p-6">
          <slot />
        </main>

        <footer class="border-t border-[#e6e8eb] bg-white px-5 py-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-sm text-[#666]">
            <div>
              Copyright &copy; {{ new Date().getFullYear() }} {{ site.name }}
            </div>
            <div />
          </div>
        </footer>
      </div>
    </div>
  </div>
</template>
