<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 5 });
</script>

<template>
  <div class="skeleton" aria-hidden="true">
    <div v-for="row in rows" :key="row" class="skeleton__row">
      <div class="skeleton__thumb" />
      <div class="skeleton__lines">
        <div class="skeleton__line skeleton__line--wide" />
        <div class="skeleton__line" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.skeleton {
  padding: 0.5rem 0;
}

.skeleton__row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.skeleton__thumb {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  background: #eee;
}

.skeleton__lines {
  flex: 1;
}

.skeleton__line {
  height: 10px;
  width: 40%;
  margin: 0.35rem 0;
  border-radius: 4px;
  background: #eee;
}

.skeleton__line--wide {
  width: 70%;
}

.skeleton__thumb,
.skeleton__line {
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
