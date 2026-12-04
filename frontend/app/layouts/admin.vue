<script setup lang="ts">
import { site } from "#shared/site";

const { user } = useUserSession();

useHead({
  title: "Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
  link: [
    {
      rel: "stylesheet",
      href: "/ElaAdmin/css/cs-skin-elastic.css",
    },
    {
      rel: "stylesheet",
      href: "/ElaAdmin/css/style.css",
    },
  ],
});
</script>

<template>
  <div id="master">
    <aside id="left-panel" class="left-panel">
      <AdminSidebar />
    </aside>

    <div id="right-panel" class="right-panel">
      <AdminNav :username="user?.name ?? 'Admin'" />

      <div>
        <slot />
      </div>
      <div class="clearfix" />

      <footer class="site-footer">
        <div class="footer-inner bg-white">
          <div class="row">
            <div class="col-sm-6">
              Copyright &copy; {{ new Date().getFullYear() }} {{ site.name }}
            </div>
            <div class="col-sm-6 text-right" />
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
#master {
  min-height: 100vh;
}
</style>
