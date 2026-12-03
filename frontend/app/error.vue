<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const isNotFound = computed(() => props.error.statusCode === 404)

useHead({
  title: `${props.error.statusCode} - Tony Gregory | Tony On The Track`,
})

function goHome() {
  clearError({ redirect: '/' })
}

function goBack() {
  if (import.meta.client && window.history.length > 1) {
    window.history.back()
    return
  }
  goHome()
}
</script>

<template>
  <div class="four-o-four">
    <img
      class="four-o-four__logo"
      src="/storage/site-img/logo.svg"
      alt="Tony On The Track"
    >
    <h1>{{ error.statusCode }}</h1>
    <h3>{{ isNotFound ? 'PAGE NOT FOUND' : 'SOMETHING WENT WRONG' }}</h3>
    <p v-if="!isNotFound && error.statusMessage" class="four-o-four__message">
      {{ error.statusMessage }}
    </p>
    <div class="four-o-four__actions">
      <button type="button" class="four-o-four__home" @click="goHome">
        GET HOME
      </button>
      <button type="button" class="four-o-four__back" @click="goBack">
        GO BACK
      </button>
    </div>
  </div>
</template>

<style scoped>
.four-o-four {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  text-align: center;
}

.four-o-four__logo {
  height: 90px;
  margin-bottom: 1rem;
}

.four-o-four h1 {
  font-size: 15rem;
  line-height: 1;
  animation: animfour 5s infinite;
}

.four-o-four a,
.four-o-four h3 {
  animation: swing 5s infinite;
}

.four-o-four__message {
  max-width: 40rem;
  margin-top: 1rem;
}

.four-o-four__actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.four-o-four__home,
.four-o-four__back {
  font-size: 1rem;
  font-weight: bold;
  padding: 0.8rem 2rem;
  border: 0;
  border-radius: 5%;
}

.four-o-four__home {
  color: white;
  background-color: mediumseagreen;
}

.four-o-four__back {
  color: #111;
  background-color: #f1f1f1;
}

@keyframes animfour {
  0% {
    opacity: 1;
  }
  70% {
    opacity: 0.5;
    transform: translateY(5px);
  }
  75% {
    opacity: 1;
  }
  80% {
    opacity: 0.2;
    transform: translateY(7px);
  }
  85% {
    opacity: 1;
  }
  100% {
    opacity: 1;
  }
}

@keyframes swing {
  0% {
    transform: translateY(7px);
  }
  50% {
    transform: translateY(-14px);
  }
  100% {
    transform: translateY(0);
  }
}

@media (max-width: 523px) {
  .four-o-four h1 {
    font-size: 9rem;
  }

  .four-o-four__actions {
    flex-direction: column;
    width: 100%;
  }
}
</style>
