<script setup lang="ts">
import type { Drumkit } from "#shared/types";

defineProps<{ kit: Drumkit }>();

const emit = defineEmits<{ view: [kit: Drumkit] }>();
</script>

<template>
  <article class="m-2 max-w-[320px] flex-[1_1_260px]">
    <button
      type="button"
      class="group relative block h-60 w-full cursor-pointer overflow-hidden border-0 bg-cover bg-center p-0 text-left"
      :style="{ backgroundImage: `url(${kit.image})` }"
      :aria-label="`View ${kit.title}`"
      @click="emit('view', kit)"
    >
      <span
        class="absolute top-0 right-0 px-3 py-1.5 text-[0.85rem] font-bold"
        :class="kit.isFree ? 'bg-[mediumseagreen] text-white' : 'bg-white text-[#111]'"
      >
        {{ kit.dprice }}
      </span>
      <span class="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-[linear-gradient(transparent,rgba(17,17,17,0.85))] px-4 py-3.5 text-white">
        <strong class="text-[1.1rem]">{{ kit.title }}</strong>
        <span class="text-[0.8rem] opacity-80">{{ kit.type }}</span>
      </span>
    </button>
  </article>
</template>
