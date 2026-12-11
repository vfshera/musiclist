<script setup lang="ts">
import type { Drumkit } from "#shared/types";

const props = defineProps<{ kit: Drumkit }>();

const emit = defineEmits<{ view: [kit: Drumkit] }>();

const player = usePlayerStore();

const catalogNo = computed(() => `KIT-${String(props.kit.id).padStart(2, "0")}`);
const isCurrent = computed(() => player.song?.sample === props.kit.sample);
const isPlayingCurrent = computed(() => isCurrent.value && player.isPlaying);

function preview() {
  if (isCurrent.value) {
    player.toggle();
    return;
  }

  player.play({
    title: `${props.kit.type} — ${props.kit.title}`,
    cover: props.kit.image,
    sample: props.kit.sample,
  });
}
</script>

<template>
  <article class="group flex min-w-0 flex-col border border-white/15 bg-ink-2">
    <div class="relative aspect-[4/5] overflow-hidden">
      <button
        type="button"
        class="absolute inset-0 block h-full w-full cursor-pointer border-0 bg-transparent p-0 text-left"
        :aria-label="`View ${kit.title}`"
        @click="emit('view', kit)"
      >
        <img
          :src="kit.image"
          :alt="`${kit.title} drumkit cover`"
          class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
          loading="lazy"
        >
        <span
          class="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.22)_0%,transparent_45%,rgba(17,17,17,0.55)_100%)]"
          aria-hidden="true"
        />
      </button>

      <span class="pointer-events-none absolute left-3 top-3 bg-paper px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-ink">
        {{ catalogNo }}
      </span>

      <button
        type="button"
        class="absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center border border-ink bg-accent text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-paper"
        :class="isPlayingCurrent ? 'bg-paper' : ''"
        :aria-label="isCurrent ? (player.isPlaying ? `Pause ${kit.title}` : `Resume ${kit.title}`) : `Preview ${kit.title}`"
        @click="preview"
      >
        <Icon
          :name="isPlayingCurrent ? 'lucide:pause' : 'lucide:play'"
          class="size-4"
          aria-hidden="true"
        />
      </button>
    </div>

    <div class="flex flex-1 flex-col border-t border-white/15 p-4">
      <div class="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
        <span>{{ kit.type }}</span>
        <span class="text-paper">{{ kit.dprice }}</span>
      </div>

      <h3 class="mt-2 font-display text-[1.65rem] uppercase leading-[0.94] text-paper">
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors duration-150 hover:text-accent"
          @click="emit('view', kit)"
        >
          {{ kit.title }}
        </button>
      </h3>

      <p class="mt-2 line-clamp-2 text-[0.8rem] leading-relaxed text-paper/60">
        {{ kit.about }}
      </p>

      <button
        type="button"
        class="mt-auto inline-flex items-center gap-1 self-start pt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:text-accent"
        @click="emit('view', kit)"
      >
        View kit
        <Icon
          name="lucide:arrow-up-right"
          class="size-3"
          aria-hidden="true"
        />
      </button>
    </div>
  </article>
</template>
