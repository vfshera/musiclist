<script setup lang="ts">
const route = useRoute();
const { clear } = useUserSession();

const links = [
  { label: "Dashboard", to: "/admin", icon: "lucide:layout-dashboard" },
  { label: "Blog", to: "/admin/blogs", icon: "lucide:message-square" },
  { label: "Gallery", to: "/admin/gallery", icon: "lucide:image" },
  { label: "Drumkits", to: "/admin/drumkits", icon: "lucide:drum" },
  { label: "Beats", to: "/admin/beats", icon: "lucide:headphones" },
  { label: "Info", to: "/info", icon: "lucide:info" },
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
  <nav class="flex h-full flex-col py-4">
    <ul class="m-0 flex list-none flex-col p-0">
      <li
        v-for="link in links"
        :key="link.to"
      >
        <NuxtLink
          :to="link.to"
          class="flex items-center gap-3 px-6 py-4 text-[15px] no-underline transition-colors"
          :class="isActive(link.to) ? 'bg-[#f5f7fa] font-semibold text-[#111]' : 'text-[#607080] hover:bg-[#f8f9fb] hover:text-[#111]'"
        >
          <Icon
            :name="link.icon"
            class="text-lg"
            aria-hidden="true"
          />
          <span>{{ link.label }}</span>
        </NuxtLink>
      </li>

      <li class="mt-2">
        <button
          type="button"
          class="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-6 py-4 text-left text-[15px] text-[orangered]"
          @click="logout"
        >
          <Icon
            name="lucide:log-out"
            class="text-lg"
            aria-hidden="true"
          />
          <span>Logout</span>
        </button>
      </li>
    </ul>
  </nav>
</template>
