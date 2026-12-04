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
    class="music-player"
    :class="{ 'player-full': player.isExpanded }"
  >
    <div class="player container">
      <div class="song-cover">
        <img
          :class="{ 'music-fx': player.isPlaying }"
          :src="player.song?.cover"
          :alt="`${player.song?.title ?? 'Song'} cover`"
        >
      </div>

      <div class="player-controls">
        <div class="player-btns">
          <button
            type="button"
            class="player-icon-btn prev"
            aria-label="Back 5 seconds"
            @click="player.skip(-5)"
          >
            <span class="ti-control-skip-backward" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="player-icon-btn play"
            :aria-label="player.isPlaying ? 'Pause' : 'Play'"
            @click="player.toggle()"
          >
            <span
              class="play-pause"
              :class="{
                'ti-control-play': !player.isPlaying,
                'ti-control-pause playing': player.isPlaying,
              }"
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            class="player-icon-btn next"
            aria-label="Forward 5 seconds"
            @click="player.skip(5)"
          >
            <span class="ti-control-skip-forward" aria-hidden="true" />
          </button>
        </div>

        <div class="player-info">
          <div class="current-time">{{ player.formatTime(player.currentTime) }}</div>
          <div class="about-song">
            <div class="song-info" :class="{ 'name-playing': player.isPlaying }">
              {{ player.song?.title }}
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
                :aria-valuenow="Math.round(player.currentTime)"
                @click="seekFromEvent"
              >
                <div class="seeker" :style="{ width: `${progress}%` }" />
              </div>
            </div>
          </div>
          <div class="end-time">{{ player.formatTime(player.duration) }}</div>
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
          <button
            type="button"
            class="mini-player"
            :aria-label="player.isExpanded ? 'Collapse player' : 'Expand player'"
            @click="player.toggleExpanded()"
          >
            <span
              :class="{
                'ti-pin2': !player.isExpanded,
                'ti-angle-down': player.isExpanded,
              }"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ti-angle-down,
.ti-pin2 {
  font-size: 0.8em !important;
}

.song-info {
  font-weight: bold;
}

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

.mini-player {
  position: absolute;
  right: 5%;
  height: 30px;
  width: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 0;
  background: transparent;
  border-radius: 20px;
  cursor: pointer;
}

.mini-player:hover {
  border: 1px #ffffff22 solid;
}

@keyframes xbutton {
  0% {
    color: #ff4500;
  }
  80% {
    color: #ff4500cc;
  }
}

.mini-player span {
  color: #ff4500;
  animation: xbutton 1s linear infinite;
  font-size: 20px;
  transform: scale(1.4);
  transition: 10ms ease-in-out;
}

.mini-player span:hover {
  font-size: 25px;
  transform: scale(1.5);
}

.music-fx {
  box-shadow: 1px 1px orangered;
}

.ti-control-skip-forward,
.ti-control-skip-backward,
.ti-control-play,
.ti-control-pause,
.ti-volume {
  font-size: 1.4em;
  transition: 5ms ease-in-out;
  cursor: pointer;
}

.ti-control-play,
.ti-control-pause {
  font-size: 1.6em;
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

.ti-control-skip-forward:hover,
.ti-control-skip-backward:hover {
  color: orangered;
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

.player-btns {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 12%;
}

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

.song-cover {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 10%;
}

.song-cover img {
  height: 70%;
  border-radius: 5px;
  width: 50%;
  object-fit: cover;
}

.player-controls {
  width: 90%;
  display: flex;
  justify-content: space-between;
}

.right-controls {
  width: 15%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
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
  .song-cover {
    display: none;
  }

  .player-controls {
    width: 100%;
  }

  .player-btns {
    width: 20%;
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
