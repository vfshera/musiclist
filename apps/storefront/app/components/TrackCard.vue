<script setup lang="ts">
import type { Beat } from "#shared/types";

const props = defineProps<{
  beat: Beat;
  price?: string | null;
  showView?: boolean;
}>();

const emit = defineEmits<{
  play: [beat: Beat];
  add: [beat: Beat];
  view: [beat: Beat];
}>();

const tags = computed(() =>
  props.beat.tags
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean),
);

const priceLabel = computed(() => props.price ?? null);
</script>

<template>
  <article class="grid grid-cols-[48px_1fr_auto] items-center gap-3 border-b-2 border-black/10 py-2.5 sm:grid-cols-[56px_1fr_auto]">
    <button
      type="button"
      class="group relative cursor-pointer border-0 bg-transparent p-0 leading-none"
      :aria-label="`Play ${beat.title}`"
      @click="emit('play', beat)"
    >
      <img
        :src="beat.cover"
        :alt="`${beat.title} cover`"
        loading="lazy"
        class="h-[50px] w-[50px] object-cover"
      >
      <span
        class="absolute inset-0 flex items-center justify-center bg-[#11111173] text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        aria-hidden="true"
      >
        <Icon
          name="lucide:play"
          aria-hidden="true"
        />
      </span>
    </button>

    <div class="min-w-0">
      <h3 class="m-0 text-base font-bold text-body">
        {{ beat.title }}
      </h3>
      <p class="m-0 text-[0.8rem] italic text-[#666]">
        {{ beat.bpmkey }}
      </p>
      <div class="hidden flex-wrap gap-1 text-[0.75rem] text-[#777] min-[524px]:flex">
        <span
          v-for="tag in tags"
          :key="tag"
        >#{{ tag }}</span>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <span
        v-if="!beat.isPaid"
        class="inline-flex h-10 min-w-16 items-center justify-center rounded-[10px] bg-[#f4f3f177] px-3 text-[0.75rem] font-medium text-[#111] sm:min-w-20 sm:text-[0.85rem]"
      >
        FREE
      </span>
      <button
        v-else
        type="button"
        class="inline-flex h-10 min-w-16 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border-0 bg-[orangered] px-3 text-[0.75rem] font-medium text-white sm:min-w-20 sm:text-[0.85rem]"
        :aria-label="`Add ${beat.title} to cart`"
        @click="emit('add', beat)"
      >
        <Icon
          name="mdi:cart"
          aria-hidden="true"
        />
        <span>{{ priceLabel ? `$${priceLabel}` : 'ADD' }}</span>
      </button>

      <button
        v-if="showView"
        type="button"
        class="cursor-pointer rounded-md border border-[#ddd] bg-white px-2.5 py-1 text-[0.75rem] text-body"
        @click="emit('view', beat)"
      >
        View
      </button>
    </div>
  </article>
</template>
