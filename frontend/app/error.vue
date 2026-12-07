<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();

const isNotFound = computed(() => props.error.statusCode === 404);

useHead({
  title: `${props.error.statusCode} - Musiclist`,
});

function goHome() {
  clearError({ redirect: "/" });
}

function goBack() {
  if (import.meta.client && window.history.length > 1) {
    window.history.back();
    return;
  }
  goHome();
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center p-8 text-center">
    <img
      class="mb-4 h-[90px]"
      src="/storage/site-img/logo.svg"
      alt="Musiclist logo"
    >
    <h1 class="text-[15rem] font-medium leading-none max-[524px]:text-[12rem]">
      {{ error.statusCode }}
    </h1>
    <h3 class="text-[1.75rem] font-medium leading-[1.2] max-[524px]:text-2xl">
      {{ isNotFound ? 'PAGE NOT FOUND' : 'SOMETHING WENT WRONG' }}
    </h3>
    <p
      v-if="!isNotFound && error.statusMessage"
      class="mt-4 max-w-[40rem] text-sm leading-[1.7] text-ink-soft"
    >
      {{ error.statusMessage }}
    </p>
    <div class="mt-8 flex gap-4 max-[524px]:w-full max-[524px]:flex-col">
      <button
        type="button"
        class="cursor-pointer rounded-[5%] border-0 bg-positive px-8 py-[0.8rem] text-base font-bold text-white"
        @click="goHome"
      >
        GET HOME
      </button>
      <button
        type="button"
        class="cursor-pointer rounded-[5%] border-0 bg-surface-muted px-8 py-[0.8rem] text-base font-bold text-ink"
        @click="goBack"
      >
        GO BACK
      </button>
    </div>
  </div>
</template>

<style scoped>
/* scoped-exception: error page entrance animations */
h1 {
  animation: animfour 5s infinite;
}

h3 {
  animation: swing 5s infinite;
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
</style>
