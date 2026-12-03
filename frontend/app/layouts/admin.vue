<script setup lang="ts">
const auth = useAuthStore()

useHead({
  link: [
    {
      rel: 'stylesheet',
      href: '/ElaAdmin/css/cs-skin-elastic.css',
    },
    {
      rel: 'stylesheet',
      href: '/ElaAdmin/css/style.css',
    },
  ],
})
</script>

<template>
  <div id="master">
    <aside id="left-panel" class="left-panel">
      <AdminSidebar />
    </aside>

    <div id="right-panel" class="right-panel">
      <AdminNav :username="auth.user?.name ?? 'Admin'" />

      <div>
        <slot />
      </div>
      <div class="clearfix" />

      <footer class="site-footer">
        <div class="footer-inner bg-white">
          <div class="row">
            <div class="col-sm-6">
              Copyright &copy; {{ new Date().getFullYear() }} Tony On The Track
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
