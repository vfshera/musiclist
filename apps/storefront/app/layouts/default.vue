<template>
  <div id="site-app">
    <a
      href="#main"
      class="skip-link"
    >Skip to content</a>
    <AppNavbar />
    <main
      id="main"
      class="site-main"
      tabindex="-1"
    >
      <slot />
    </main>
    <AppFooter />
    <MusicPlayer />
  </div>
</template>
