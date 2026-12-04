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
  <div class="music-player player-full">
    <div class="player container">
      <div class="player-controls">
        <div class="player-btns">
          <button
            type="button"
            class="player-icon-btn play"
            :aria-label="isPlaying ? 'Pause' : 'Play'"
            @click="isCurrent ? player.toggle() : player.play(music)"
          >
            <span
              class="play-pause"
              :class="{
                'ti-control-play': !isPlaying,
                'ti-control-pause playing': isPlaying,
              }"
              aria-hidden="true"
            />
          </button>
        </div>

        <div class="player-info">
          <div class="current-time">{{ player.formatTime(isCurrent ? player.currentTime : 0) }}</div>
          <div class="about-song">
            <div class="song-info" :class="{ 'beat-title-playing': isPlaying }">
              {{ music.title }}
            </div>
            <div class="song-progress">
              <div
                ref="progressBar"
                class="song-progress-bar"
                role="slider"
                tabindex="0"
                aria-label="Seek"
                :aria-valuemin="0"
                :aria-valuemax="Math.round(player.duration)"
                :aria-valuenow="Math.round(isCurrent ? player.currentTime : 0)"
                @click="seekFromEvent"
              >
                <div class="seeker" :style="{ width: `${isCurrent ? progress : 0}%` }" />
              </div>
            </div>
          </div>
          <div class="end-time">{{ player.formatTime(isCurrent ? player.duration : 0) }}</div>
        </div>

        <div class="right-controls">
          <button
            type="button"
            class="player-icon-btn volume-btn"
            :aria-label="player.muted ? 'Unmute' : 'Mute'"
            @click="player.toggleMute()"
          >
            <span id="vol-state" class="ti-volume" aria-hidden="true" />
          </button>
          <div
            ref="volumeBar"
            class="vol-bg"
            role="slider"
            tabindex="0"
            aria-label="Volume"
            :aria-valuemin="0"
            :aria-valuemax="100"
            :aria-valuenow="volumePercent"
            @click="volumeFromEvent"
          >
            <div class="vol-seeker" :style="{ width: `${volumePercent}%` }" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.music-player {
  background-color: #111111;
  height: 60px;
  width: 100%;
  z-index: 100;
}

.player-full {
  position: fixed !important;
  bottom: 0 !important;
}

.player {
  color: #ffffff;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.player-controls {
  width: 100%;
  display: flex;
  justify-content: space-between;
}

.player-btns {
  display: flex;
  align-items: center;
  width: 8%;
}

.player-icon-btn {
  border: 0;
  background: transparent;
  color: inherit;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ti-control-play,
.ti-control-pause,
.ti-volume {
  font-size: 1.4em;
  cursor: pointer;
}

.ti-control-play,
.ti-control-pause {
  font-size: 1.6em;
}

.ti-control-pause:hover,
.ti-control-play:hover {
  background-color: #ffffff14;
  padding: 10px;
  border-radius: 12px;
  color: orangered;
}

.playing {
  background-color: #ffffff14;
  padding: 7px;
  border-radius: 12px;
  border: 2px orangered solid;
}

.ti-volume:hover {
  color: orangered;
}

.player-info {
  width: 73%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.about-song {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 70%;
}

.song-info {
  font-weight: bold;
}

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

.song-progress-bar {
  margin-top: 7px;
  background-color: #ffffff;
  height: 5px;
  border-radius: 10px;
  width: 80%;
  cursor: pointer;
}

.seeker {
  background-color: orangered;
  height: 100%;
  border-radius: 7px;
  width: 0;
}

.vol-bg {
  background-color: #ffffff11;
  height: 5px;
  border-radius: 5px;
  width: 75%;
  cursor: pointer;
}

.vol-seeker {
  background-color: orangered;
  height: 100%;
  border-radius: 5px;
  width: 65%;
}

.volume-btn {
  width: 20%;
}

.right-controls {
  width: 15%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-time,
.end-time {
  font-size: 1rem;
  font-weight: 600;
}

.song-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

@media (max-width: 760px) {
  .player-btns {
    width: 12%;
  }

  .right-controls {
    width: 22%;
  }

  .about-song {
    width: 62%;
  }

  .current-time,
  .end-time {
    font-size: 0.8rem;
  }
}
</style>
