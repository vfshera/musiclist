<template>
  <div id="site-app">
    <AppNavbar />
    <main class="site-main">
      <slot />
    </main>
    <AppFooter />
    <MusicPlayer />
  </div>
</template>
