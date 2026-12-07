<script setup lang="ts">
const player = usePlayerStore();

const progressBar = ref<HTMLElement | null>(null);
const volumeBar = ref<HTMLElement | null>(null);

const progress = computed(() => {
  if (!player.duration) return 0;
  return Math.min(100, (player.currentTime / player.duration) * 100);
});

const volumePercent = computed(() =>
  player.muted ? 0 : Math.round(player.volume * 100),
);

function seekFromEvent(event: MouseEvent) {
  const element = progressBar.value;
  if (!element || !player.duration) return;

  const rect = element.getBoundingClientRect();
  const ratio = (event.clientX - rect.left) / rect.width;
  player.seek(ratio * player.duration);
}

function volumeFromEvent(event: MouseEvent) {
  const element = volumeBar.value;
  if (!element) return;

  const rect = element.getBoundingClientRect();
  const ratio = (event.clientX - rect.left) / rect.width;
  player.setVolume(ratio);
}
</script>

<template>
  <div
    v-show="player.isVisible && player.song"
    class="z-[100] h-[60px] w-full bg-[#111]"
    :class="player.isExpanded ? 'fixed bottom-0' : ''"
  >
    <div class="mx-auto flex h-full w-full items-center justify-between px-[15px] text-white bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
      <div class="hidden h-full w-[10%] flex-col justify-center min-[761px]:flex">
        <img
          :class="player.isPlaying ? 'shadow-[1px_1px_orangered]' : ''"
          class="h-[70%] w-1/2 rounded-[5px] object-cover"
          :src="player.song?.cover"
          :alt="`${player.song?.title ?? 'Song'} cover`"
        >
      </div>

      <div class="flex w-full items-center justify-between min-[761px]:w-[90%]">
        <div class="flex w-[20%] items-center justify-between min-[761px]:w-[12%]">
          <button
            type="button"
            class="flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit"
            aria-label="Back 5 seconds"
            @click="player.skip(-5)"
          >
            <Icon name="lucide:skip-back" class="size-[1.4em] cursor-pointer transition-colors duration-75 hover:text-accent" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit"
            :aria-label="player.isPlaying ? 'Pause' : 'Play'"
            @click="player.toggle()"
          >
            <Icon
              :name="player.isPlaying ? 'lucide:pause' : 'lucide:play'"
              class="size-[1.6em] cursor-pointer rounded-xl transition-[background-color,color,padding] duration-75 hover:bg-white/[0.08] hover:p-[10px] hover:text-accent"
              :class="player.isPlaying ? 'rounded-xl border-2 border-solid border-accent bg-white/[0.08] p-[7px]' : ''"
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            class="flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit"
            aria-label="Forward 5 seconds"
            @click="player.skip(5)"
          >
            <Icon name="lucide:skip-forward" class="size-[1.4em] cursor-pointer transition-colors duration-75 hover:text-accent" aria-hidden="true" />
          </button>
        </div>

        <div class="flex w-[73%] items-center justify-center">
          <div class="text-[0.8rem] font-semibold min-[761px]:text-base">{{ player.formatTime(player.currentTime) }}</div>
          <div class="flex w-[62%] flex-col items-center justify-center min-[761px]:w-[70%]">
            <div class="font-bold" :class="{ 'name-playing': player.isPlaying }">
              {{ player.song?.title }}
            </div>
            <div class="flex w-full items-center justify-center">
              <div
                ref="progressBar"
                class="mt-[7px] h-[5px] w-[80%] cursor-pointer rounded-[10px] bg-white"
                role="slider"
                tabindex="0"
                aria-label="Seek"
                :aria-valuemin="0"
                :aria-valuemax="Math.round(player.duration)"
                :aria-valuenow="Math.round(player.currentTime)"
                @click="seekFromEvent"
              >
                <div class="h-full rounded-[7px] bg-accent" :style="{ width: `${progress}%` }" />
              </div>
            </div>
          </div>
          <div class="text-[0.8rem] font-semibold min-[761px]:text-base">{{ player.formatTime(player.duration) }}</div>
        </div>

        <div class="relative flex w-[22%] items-center justify-between min-[761px]:w-[15%]">
          <button
            type="button"
            class="flex w-[20%] cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit"
            :aria-label="player.muted ? 'Unmute' : 'Mute'"
            @click="player.toggleMute()"
          >
            <Icon
              :name="player.muted ? 'lucide:volume-x' : 'lucide:volume-2'"
              class="size-[1.4em] cursor-pointer transition-colors duration-75 hover:text-accent"
              aria-hidden="true"
            />
          </button>
          <div
            ref="volumeBar"
            class="h-[5px] w-[75%] cursor-pointer rounded-[5px] bg-white/[0.067]"
            role="slider"
            tabindex="0"
            aria-label="Volume"
            :aria-valuemin="0"
            :aria-valuemax="100"
            :aria-valuenow="volumePercent"
            @click="volumeFromEvent"
          >
            <div class="h-full rounded-[5px] bg-accent" :style="{ width: `${volumePercent}%` }" />
          </div>
          <button
            type="button"
            class="absolute right-[5%] flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[20px] border-0 bg-transparent hover:border hover:border-solid hover:border-white/[0.133]"
            :aria-label="player.isExpanded ? 'Collapse player' : 'Expand player'"
            @click="player.toggleExpanded()"
          >
            <Icon
              :name="player.isExpanded ? 'lucide:chevron-down' : 'lucide:pin'"
              class="mini-player-icon size-5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* scoped-exception: legacy mini-player pulse and animated gradient title */
.mini-player-icon {
  color: #ff4500;
  animation: xbutton 1s linear infinite;
}

@keyframes xbutton {
  0% {
    color: #ff4500;
  }
  80% {
    color: #ff4500cc;
  }
}

/* scoped-exception: animated gradient title while playing */
.name-playing {
  background: linear-gradient(
    90deg,
    #ff0000,
    #ffff00,
    #ff00f3,
    #0033ff,
    #7fff00,
    #ff00c4,
    #08f7fe,
    #f5d300,
    #a5d8f3,
    #fdc7d7,
    #00feca,
    #ff8b8b,
    #f85125,
    #ce96fb,
    #ff0000
  );
  background-size: 1000%;
  -webkit-text-fill-color: transparent;
  -webkit-background-clip: text;
  background-clip: text;
  animation: smoothgradient 100s linear infinite;
}

@keyframes smoothgradient {
  0% {
    background-position: 0%;
  }
  100% {
    background-position: 1000%;
  }
}
</style>
