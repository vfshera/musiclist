<script setup lang="ts">
import type { GalleryImage } from "#shared/types";

defineProps<{ image: GalleryImage }>();

const emit = defineEmits<{ open: [image: GalleryImage] }>();
</script>

<template>
  <button
    type="button"
    class="gallery-tile"
    :aria-label="`Preview ${image.name}`"
    @click="emit('open', image)"
  >
    <img loading="lazy" :src="image.img_url" :alt="image.name.toLowerCase()">
  </button>
</template>

<style scoped>
.gallery-tile {
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  overflow: hidden;
  line-height: 0;
}

.gallery-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.gallery-tile:hover img {
  transform: scale(1.06);
}
</style>
