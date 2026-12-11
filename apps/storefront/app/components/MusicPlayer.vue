<script setup lang="ts">
const player = usePlayerStore();

const progress = computed(() => {
  if (!player.duration) return 0;
  return Math.min(100, (player.currentTime / player.duration) * 100);
});

const volumePercent = computed(() => {
  if (player.muted) return 0;
  return Math.round(player.volume * 100);
});

const progressStyle = computed(() => ({
  backgroundImage: `linear-gradient(to right, #ff4500 0%, #ff4500 ${progress.value}%, rgba(243, 234, 216, 0.18) ${progress.value}%, rgba(243, 234, 216, 0.18) 100%)`,
}));

const volumeStyle = computed(() => ({
  backgroundImage: `linear-gradient(to right, #f3ead8 0%, #f3ead8 ${volumePercent.value}%, rgba(243, 234, 216, 0.18) ${volumePercent.value}%, rgba(243, 234, 216, 0.18) 100%)`,
}));

const title = computed(() => player.song?.title ?? "");

function seek(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  if (Number.isFinite(value)) player.seek(value);
}

function changeVolume(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  if (!Number.isFinite(value)) return;

  if (player.muted) player.toggleMute();
  player.setVolume(value / 100);
}
</script>

<template>
  <Transition name="dock">
    <section
      v-if="player.isVisible && player.song"
      class="player-dock fixed inset-x-0 bottom-0 z-[1020] border-t border-white/15 bg-ink/95 backdrop-blur-md"
      role="region"
      aria-label="Now playing"
    >
      <StoreContainer>
        <!-- Desktop -->
        <div class="hidden h-[84px] items-center gap-5 md:flex">
          <div class="flex w-[180px] shrink-0 items-center gap-3 lg:w-[230px]">
            <img
              :src="player.song?.cover"
              :alt="`${title} cover`"
              class="h-12 w-12 border border-white/15 object-cover"
            >
            <div class="min-w-0">
              <p class="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-accent">
                Now playing
              </p>
              <p class="mt-0.5 truncate text-sm font-semibold text-paper">
                {{ title }}
              </p>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-1">
            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center text-paper/70 transition-colors duration-150 hover:text-paper"
              aria-label="Back 5 seconds"
              @click="player.skip(-5)"
            >
              <Icon
                name="lucide:rotate-ccw"
                class="size-4"
                aria-hidden="true"
              />
              <span class="sr-only">5 seconds</span>
            </button>

            <button
              type="button"
              class="flex h-12 w-12 items-center justify-center border border-accent bg-accent text-ink transition-colors duration-150 hover:bg-paper"
              :aria-label="player.isPlaying ? `Pause ${title}` : `Play ${title}`"
              @click="player.toggle()"
            >
              <Icon
                :name="player.isPlaying ? 'lucide:pause' : 'lucide:play'"
                class="size-5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center text-paper/70 transition-colors duration-150 hover:text-paper"
              aria-label="Forward 5 seconds"
              @click="player.skip(5)"
            >
              <Icon
                name="lucide:rotate-cw"
                class="size-4"
                aria-hidden="true"
              />
              <span class="sr-only">5 seconds</span>
            </button>
          </div>

          <div class="flex min-w-0 flex-1 items-center gap-3">
            <span class="w-10 shrink-0 text-right font-mono text-[10px] text-paper/65">
              {{ player.formatTime(player.currentTime) }}
            </span>
            <input
              type="range"
              class="range flex-1"
              :style="progressStyle"
              aria-label="Seek through the preview"
              min="0"
              :max="Math.max(player.duration, 1)"
              step="1"
              :value="Math.round(player.currentTime)"
              :disabled="!player.duration"
              @input="seek"
            >
            <span class="w-10 shrink-0 font-mono text-[10px] text-paper/65">
              {{ player.formatTime(player.duration) }}
            </span>
          </div>

          <div class="hidden w-[136px] shrink-0 items-center gap-2 lg:flex">
            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center text-paper/70 transition-colors duration-150 hover:text-paper"
              :aria-label="player.muted ? 'Unmute preview' : 'Mute preview'"
              @click="player.toggleMute()"
            >
              <Icon
                :name="player.muted ? 'lucide:volume-x' : 'lucide:volume-2'"
                class="size-4"
                aria-hidden="true"
              />
            </button>
            <input
              type="range"
              class="range w-[72px]"
              :style="volumeStyle"
              aria-label="Preview volume"
              min="0"
              max="100"
              step="1"
              :value="volumePercent"
              @input="changeVolume"
            >
          </div>

          <button
            type="button"
            class="flex h-11 w-11 shrink-0 items-center justify-center border border-white/20 text-paper/70 transition-colors duration-150 hover:border-paper hover:text-paper"
            aria-label="Close player"
            @click="player.close()"
          >
            <Icon
              name="lucide:x"
              class="size-4"
              aria-hidden="true"
            />
          </button>
        </div>

        <!-- Mobile -->
        <div class="pb-2.5 md:hidden">
          <div class="flex items-center gap-3 pt-2.5">
            <img
              :src="player.song?.cover"
              :alt="`${title} cover`"
              class="h-10 w-10 shrink-0 border border-white/15 object-cover"
            >
            <div class="min-w-0 flex-1">
              <p class="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-accent">
                Now playing
              </p>
              <p class="truncate text-[13px] font-semibold text-paper">
                {{ title }}
              </p>
            </div>
            <button
              type="button"
              class="flex h-11 w-11 shrink-0 items-center justify-center border border-accent bg-accent text-ink"
              :aria-label="player.isPlaying ? `Pause ${title}` : `Play ${title}`"
              @click="player.toggle()"
            >
              <Icon
                :name="player.isPlaying ? 'lucide:pause' : 'lucide:play'"
                class="size-4"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              class="flex h-11 w-11 shrink-0 items-center justify-center border border-white/20 text-paper/70"
              aria-label="Close player"
              @click="player.close()"
            >
              <Icon
                name="lucide:x"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>

          <div class="mt-1 flex items-center gap-2">
            <span class="w-8 shrink-0 font-mono text-[9px] text-paper/65">
              {{ player.formatTime(player.currentTime) }}
            </span>
            <input
              type="range"
              class="range flex-1"
              :style="progressStyle"
              aria-label="Seek through the preview"
              min="0"
              :max="Math.max(player.duration, 1)"
              step="1"
              :value="Math.round(player.currentTime)"
              :disabled="!player.duration"
              @input="seek"
            >
            <span class="w-8 shrink-0 text-right font-mono text-[9px] text-paper/65">
              {{ player.formatTime(player.duration) }}
            </span>
          </div>
        </div>
      </StoreContainer>

      <p
        class="sr-only"
        role="status"
        aria-live="polite"
      >
        {{ player.isPlaying ? `Playing ${title}` : `Paused ${title}` }}
      </p>
    </section>
  </Transition>
</template>

<style scoped>
/* scoped-exception: native range styling and the player's one dock transition */
.player-dock {
  padding-bottom: env(safe-area-inset-bottom);
}

.range {
  display: block;
  height: 28px;
  appearance: none;
  border: 0;
  border-radius: 0;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 4px;
  cursor: pointer;
}

.range:disabled {
  cursor: default;
  opacity: 0.4;
}

.range::-webkit-slider-runnable-track {
  height: 4px;
  background: transparent;
}

.range::-webkit-slider-thumb {
  width: 13px;
  height: 13px;
  margin-top: -4.5px;
  appearance: none;
  border: 2px solid var(--color-ink);
  border-radius: 0;
  background: var(--color-paper);
  box-shadow: 0 0 0 1px var(--color-paper);
}

.range::-moz-range-track {
  height: 4px;
  background: transparent;
}

.range::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border: 2px solid var(--color-ink);
  border-radius: 0;
  background: var(--color-paper);
}

.range:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
}

.dock-enter-active,
.dock-leave-active {
  transition:
    transform 220ms var(--ease-out-strong),
    opacity 160ms ease;
}

.dock-enter-from,
.dock-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
