<script setup lang="ts">
import type { Beat } from "#shared/types";

const props = defineProps<{
  beat: Beat;
  index: number;
  price?: string | null;
}>();

const emit = defineEmits<{ add: [beat: Beat] }>();

const player = usePlayerStore();

const tags = computed(() =>
  props.beat.tags
    .split(",")
    .map(tag => tag.trim())
    .filter(tag => Boolean(tag) && !/^\d+\s*bpm$/i.test(tag)),
);

const catalogNo = computed(() => `ML-${String(props.beat.id).padStart(3, "0")}`);
const detailPath = computed(() => `/beats/${props.beat.handle ?? props.beat.id}`);
const isCurrent = computed(() => player.song?.sample === props.beat.sample);
const isPlayingCurrent = computed(() => isCurrent.value && player.isPlaying);
const isFree = computed(() => !props.beat.isPaid);
const priceLabel = computed(() => props.price ? `$${props.price}` : "ADD");

function toggle() {
  if (isCurrent.value) {
    player.toggle();
    return;
  }

  player.play({
    title: props.beat.title,
    cover: props.beat.cover,
    sample: props.beat.sample,
  });
}
</script>

<template>
  <article
    class="group relative grid grid-cols-[44px_48px_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/12 py-3 transition-colors duration-150 hover:bg-white/[0.03] md:grid-cols-[44px_52px_minmax(0,1fr)_150px_180px] md:gap-4 xl:grid-cols-[44px_52px_minmax(0,1fr)_150px_180px_180px]"
    :class="isCurrent ? 'bg-white/[0.035]' : ''"
  >
    <span
      v-if="isCurrent"
      class="absolute inset-y-0 left-0 w-[2px] bg-accent"
      aria-hidden="true"
    />

    <button
      type="button"
      class="flex h-11 w-11 items-center justify-center border text-paper transition-colors duration-150"
      :class="isPlayingCurrent ? 'border-accent text-accent' : 'border-white/20 hover:border-accent hover:text-accent'"
      :aria-label="isCurrent ? (player.isPlaying ? `Pause ${beat.title}` : `Resume ${beat.title}`) : `Preview ${beat.title}`"
      @click="toggle"
    >
      <Icon
        :name="isPlayingCurrent ? 'lucide:pause' : 'lucide:play'"
        class="size-4"
        aria-hidden="true"
      />
    </button>

    <NuxtLink
      :to="detailPath"
      class="block h-12 w-12 overflow-hidden border border-white/15"
      :aria-label="`View ${beat.title}`"
    >
      <img
        :src="beat.cover"
        :alt="`${beat.title} cover`"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
      >
    </NuxtLink>

    <div class="min-w-0">
      <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">
        {{ String(index).padStart(2, "0") }} / {{ catalogNo }}
      </p>
      <NuxtLink
        :to="detailPath"
        class="mt-0.5 inline-block max-w-full"
      >
        <h3 class="truncate text-[0.95rem] font-semibold leading-tight text-paper transition-colors duration-150 group-hover:text-paper md:text-lg">
          {{ beat.title }}
        </h3>
      </NuxtLink>
      <p class="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-paper/55 md:hidden">
        {{ beat.bpmkey }}
      </p>
    </div>

    <p class="hidden font-mono text-[10px] uppercase tracking-[0.08em] text-paper/60 md:block">
      {{ beat.bpmkey }}
    </p>

    <div class="hidden flex-wrap gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.08em] text-smoke xl:flex">
      <span
        v-for="tag in tags"
        :key="tag"
      >{{ tag }}</span>
    </div>

    <div class="flex items-center justify-end">
      <span
        v-if="isFree"
        class="flex h-12 min-w-[72px] flex-col items-center justify-center gap-0.5 border border-paper/25 px-2.5 text-paper"
      >
        <span class="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-paper/60">Sampler</span>
        <span class="font-mono text-[11px] font-bold leading-none text-paper">FREE</span>
      </span>
      <button
        v-else
        type="button"
        class="flex h-12 min-w-[72px] flex-col items-center justify-center gap-0.5 bg-accent px-2.5 text-ink transition-colors duration-150 hover:bg-paper"
        :aria-label="price ? `Add ${beat.title} with Basic license for $${price}` : `Add ${beat.title} with a Basic license`"
        @click="emit('add', beat)"
      >
        <span class="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-ink/75">Basic</span>
        <span class="flex items-center gap-1 font-mono text-[11px] font-bold leading-none">
          {{ priceLabel }}
          <Icon
            name="lucide:plus"
            class="size-3"
            aria-hidden="true"
          />
        </span>
      </button>
    </div>
  </article>
</template>
