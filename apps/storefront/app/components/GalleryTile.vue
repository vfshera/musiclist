<script setup lang="ts">
import type { GalleryImage } from "#shared/types";

defineProps<{ image: GalleryImage }>();

const emit = defineEmits<{ open: [image: GalleryImage] }>();
</script>

<template>
  <button
    type="button"
    class="group cursor-pointer overflow-hidden border-0 bg-transparent p-0 leading-none"
    :aria-label="`Preview ${image.name}`"
    @click="emit('open', image)"
  >
    <img
      loading="lazy"
      :src="image.img_url"
      :alt="image.name.toLowerCase()"
      class="h-full w-full object-cover transition-transform duration-[350ms] ease-in-out group-hover:scale-[1.06]"
    >
  </button>
</template>
