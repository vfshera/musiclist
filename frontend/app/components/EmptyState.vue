<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    message?: string;
  }>(),
  { message: "" },
);
</script>

<template>
  <div class="empty-state">
    <i class="ti-folder empty-state__icon" aria-hidden="true" />
    <h3 class="empty-state__title">{{ title }}</h3>
    <p v-if="message" class="empty-state__message">{{ message }}</p>
    <slot />
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
  color: #666;
}

.empty-state__icon {
  font-size: 3rem;
  color: #ccc;
  margin-bottom: 0.75rem;
}

.empty-state__title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.empty-state__message {
  max-width: 32rem;
  margin-bottom: 1rem;
}
</style>
