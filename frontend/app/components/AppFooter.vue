<script setup lang="ts">
import { site } from "#shared/site";

const player = usePlayerStore();
const year = new Date().getFullYear();
</script>

<template>
  <div class="footer-base">
    <div class="container">
      <footer>
        <div class="info">
          <p class="site-brand">{{ site.name }}</p>
          <p>All Rights Reserved &copy; {{ year }}</p>
          <a :href="`mailto:${site.email}`">{{ site.email }}</a>
        </div>

        <NuxtLink to="/terms-and-conditions" class="tnc">
          Terms &amp; Conditions
        </NuxtLink>
      </footer>
    </div>

    <section :class="{ 'with-player': player.isVisible }">
      <span class="dev-name">
        <a style="text-decoration: none" href="mailto:fshera96@gmail.com">
          Developed by Franklin Shera
        </a>
      </span>
    </section>
  </div>
</template>

<style scoped>
.tnc {
  font-weight: bold;
}

.info {
  font-size: 18px;
  font-weight: bold;
  color: black;
}

.info p {
  color: black;
}

.info a {
  color: black;
}

section {
  margin-top: 20px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #111;
  color: rgba(255, 255, 255, 0.4);
}

.with-player {
  margin-bottom: 60px !important;
  background-color: #111;
}

section:hover {
  color: white;
}

footer {
  margin-top: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

@media (max-width: 760px) {
  footer {
    flex-direction: column;
    gap: 1.5rem;
    text-align: center;
  }
}
</style>
