<script setup lang="ts">
import type { Beat } from "#shared/types";

const props = withDefaults(defineProps<{
  beat: Beat;
  price?: string | null;
  linkToDetail?: boolean;
  eager?: boolean;
}>(), {
  price: null,
  linkToDetail: true,
  eager: false,
});

const player = usePlayerStore();

const tags = computed(() =>
  props.beat.tags
    .split(",")
    .map(tag => tag.trim())
    .filter(tag => Boolean(tag) && !/^\d+\s*bpm$/i.test(tag))
    .slice(0, 3),
);

const catalogNo = computed(() => `ML-${String(props.beat.id).padStart(3, "0")}`);
const detailPath = computed(() => `/beats/${props.beat.handle ?? props.beat.id}`);
const isCurrent = computed(() => player.song?.sample === props.beat.sample);
const isPlayingCurrent = computed(() => isCurrent.value && player.isPlaying);
const priceLabel = computed(() => props.price ? `$${props.price}` : null);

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
  <div class="group relative border border-white/15 bg-ink-2">
    <div class="relative aspect-square overflow-hidden">
      <component
        :is="linkToDetail ? 'NuxtLink' : 'div'"
        :to="linkToDetail ? detailPath : undefined"
        :aria-label="linkToDetail ? `View ${beat.title}` : undefined"
        class="absolute inset-0 block"
      >
        <img
          :src="beat.cover"
          :alt="`${beat.title} cover`"
          class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
          :loading="eager ? 'eager' : 'lazy'"
        >
        <span
          class="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.28)_0%,transparent_45%,rgba(17,17,17,0.28)_100%)]"
          aria-hidden="true"
        />
      </component>

      <span class="pointer-events-none absolute left-4 top-4 bg-paper/90 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ink">
        Musiclist / Sleeve
      </span>
      <span class="pointer-events-none absolute right-4 top-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/80">
        {{ catalogNo }}
      </span>

      <button
        type="button"
        class="absolute bottom-4 right-4 z-10 flex h-14 w-14 items-center justify-center border border-ink bg-accent text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-paper md:h-16 md:w-16"
        :class="isPlayingCurrent ? 'bg-paper' : ''"
        :aria-label="isCurrent ? (player.isPlaying ? `Pause ${beat.title}` : `Resume ${beat.title}`) : `Preview ${beat.title}`"
        @click="toggle"
      >
        <Icon
          :name="isPlayingCurrent ? 'lucide:pause' : 'lucide:play'"
          class="ml-0.5 size-6 md:size-7"
          aria-hidden="true"
        />
      </button>
    </div>

    <component
      :is="linkToDetail ? 'NuxtLink' : 'div'"
      :to="linkToDetail ? detailPath : undefined"
      class="block border-t-2 border-ink bg-paper px-4 py-4 text-ink md:px-5"
    >
      <div class="flex items-baseline justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/65">
        <span>{{ catalogNo }} / {{ isCurrent ? "In the player" : "New pressing" }}</span>
        <span>{{ beat.bpmkey }}</span>
      </div>

      <h3 class="mt-2 font-display text-[2rem] uppercase leading-[0.92] tracking-[0.01em] md:text-[2.4rem]">
        {{ beat.title }}
      </h3>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-ink/20 pt-3">
        <div class="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ink/70">
          <span
            v-for="tag in tags"
            :key="tag"
          >{{ tag }}</span>
        </div>
        <span
          v-if="priceLabel"
          class="inline-flex items-center gap-1 bg-accent px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-ink"
        >
          Basic {{ priceLabel }}
        </span>
        <span
          v-else-if="!beat.isPaid"
          class="inline-flex items-center gap-1 border border-ink/40 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-ink"
        >
          Free sampler
        </span>
      </div>
    </component>
  </div>
</template>
