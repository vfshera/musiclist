import { defineStore } from "pinia";
import type { Song } from "#shared/types";

export const usePlayerStore = defineStore("player", () => {
  const song = ref<Song | null>(null);
  const isPlaying = ref(false);
  const isExpanded = ref(false);
  const isVisible = ref(false);
  const currentTime = ref(0);
  const duration = ref(0);
  const volume = ref(0.65);
  const muted = ref(false);

  const audio = shallowRef<HTMLAudioElement | null>(null);

  function ensureAudio(): HTMLAudioElement | null {
    if (!import.meta.client) return null;

    if (!audio.value) {
      const element = new Audio();
      element.loop = true;
      element.volume = volume.value;
      element.muted = muted.value;

      element.addEventListener("loadedmetadata", () => {
        duration.value = Number.isFinite(element.duration) ? element.duration : 0;
      });
      element.addEventListener("timeupdate", () => {
        currentTime.value = element.currentTime;
      });
      element.addEventListener("play", () => {
        isPlaying.value = true;
      });
      element.addEventListener("pause", () => {
        isPlaying.value = false;
      });

      audio.value = element;
    }

    return audio.value;
  }

  async function play(next: Song) {
    if (!import.meta.client) return;

    const element = ensureAudio();
    if (!element) return;

    const changed = song.value?.sample !== next.sample;
    song.value = next;
    isVisible.value = true;

    if (changed) {
      element.src = next.sample;
      element.currentTime = 0;
      currentTime.value = 0;
      duration.value = 0;
    }

    try {
      await element.play();
      isPlaying.value = true;
    }
    catch {
      isPlaying.value = false;
    }
  }

  function toggle() {
    const element = ensureAudio();
    if (!element) return;

    if (element.paused) {
      void element.play();
    }
    else {
      element.pause();
    }
  }

  function pause() {
    audio.value?.pause();
  }

  function seek(seconds: number) {
    const element = ensureAudio();
    if (!element || !Number.isFinite(element.duration)) return;

    element.currentTime = Math.min(Math.max(0, seconds), element.duration);
    currentTime.value = element.currentTime;
  }

  function skip(delta: number) {
    seek((audio.value?.currentTime ?? 0) + delta);
  }

  function setVolume(next: number) {
    volume.value = Math.min(Math.max(0, next), 1);
    if (audio.value) audio.value.volume = volume.value;
  }

  function toggleMute() {
    muted.value = !muted.value;
    if (audio.value) audio.value.muted = muted.value;
  }

  function toggleExpanded() {
    isExpanded.value = !isExpanded.value;
  }

  function close() {
    pause();
    isVisible.value = false;
    isExpanded.value = false;
  }

  function formatTime(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) return `${mins}:${String(rest).padStart(2, "0")}`;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }

  return {
    song,
    isPlaying,
    isExpanded,
    isVisible,
    currentTime,
    duration,
    volume,
    muted,
    play,
    toggle,
    pause,
    seek,
    skip,
    setVolume,
    toggleMute,
    toggleExpanded,
    close,
    formatTime,
  };
});
