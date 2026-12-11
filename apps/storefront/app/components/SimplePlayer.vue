<script setup lang="ts">
import type { Song } from "#shared/types";

const props = defineProps<{ music: Song }>();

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

const isCurrent = computed(() => player.song?.sample === props.music.sample);
const isPlaying = computed(() => isCurrent.value && player.isPlaying);

onMounted(() => {
  if (!isCurrent.value) player.play(props.music);
});

watch(
  () => props.music.sample,
  () => player.play(props.music),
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
  <div class="fixed bottom-0 z-[100] h-[60px] w-full bg-[#111]">
    <div class="mx-auto flex h-full w-full items-center justify-between px-[15px] text-white bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
      <div class="flex w-full items-center justify-between">
        <div class="flex w-[8%] items-center max-[761px]:w-[12%]">
          <button
            type="button"
            class="flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit"
            :aria-label="isPlaying ? 'Pause' : 'Play'"
            @click="isCurrent ? player.toggle() : player.play(music)"
          >
            <Icon
              :name="isPlaying ? 'lucide:pause' : 'lucide:play'"
              class="size-[1.6em] cursor-pointer rounded-xl transition-[background-color,color,padding] duration-75 hover:bg-white/[0.08] hover:p-[10px] hover:text-accent"
              :class="isPlaying ? 'rounded-xl border-2 border-solid border-accent bg-white/[0.08] p-[7px]' : ''"
              aria-hidden="true"
            />
          </button>
        </div>

        <div class="flex w-[73%] items-center justify-center">
          <div class="text-base font-semibold max-[761px]:text-[0.8rem]">
            {{ player.formatTime(isCurrent ? player.currentTime : 0) }}
          </div>
          <div class="flex w-[70%] flex-col items-center justify-center max-[761px]:w-[62%]">
            <div
              class="font-bold"
              :class="{ 'beat-title-playing': isPlaying }"
            >
              {{ music.title }}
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
                :aria-valuenow="Math.round(isCurrent ? player.currentTime : 0)"
                @click="seekFromEvent"
              >
                <div
                  class="h-full rounded-[7px] bg-accent"
                  :style="{ width: `${isCurrent ? progress : 0}%` }"
                />
              </div>
            </div>
          </div>
          <div class="text-base font-semibold max-[761px]:text-[0.8rem]">
            {{ player.formatTime(isCurrent ? player.duration : 0) }}
          </div>
        </div>

        <div class="flex w-[15%] items-center justify-between max-[761px]:w-[22%]">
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
            <div
              class="h-full rounded-[5px] bg-accent"
              :style="{ width: `${volumePercent}%` }"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* scoped-exception: animated gradient title while playing */
.beat-title-playing {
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
