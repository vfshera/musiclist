<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 5 });
</script>

<template>
  <div
    class="py-2"
    aria-hidden="true"
  >
    <div
      v-for="row in rows"
      :key="row"
      class="flex items-center gap-3 border-b border-[#f0f0f0] py-2"
    >
      <div class="skeleton-pulse h-[50px] w-[50px] rounded bg-[#eee]" />
      <div class="flex-1">
        <div class="skeleton-pulse my-[0.35rem] h-[10px] w-[70%] rounded bg-[#eee]" />
        <div class="skeleton-pulse my-[0.35rem] h-[10px] w-[40%] rounded bg-[#eee]" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* scoped-exception: skeleton pulse animation */
.skeleton-pulse {
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.45;
  }
}
</style>
