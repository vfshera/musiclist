import { defineStore } from "pinia";
import type { Beat, Drumkit, LicenseCode } from "#shared/types";

const BEAT_KEY = "beatCart";
const KIT_KEY = "kitCart";

export const useCartStore = defineStore("cart", () => {
  const beats = ref<Beat[]>([]);
  const kits = ref<Drumkit[]>([]);

  const count = computed(() => beats.value.length + kits.value.length);
  const kitTotal = computed(() =>
    kits.value.reduce((total, kit) => total + kit.price, 0),
  );
  const isEmpty = computed(() => count.value === 0);

  function persist() {
    if (!import.meta.client) return;
    localStorage.setItem(BEAT_KEY, JSON.stringify(beats.value));
    localStorage.setItem(KIT_KEY, JSON.stringify(kits.value));
  }

  function hydrate() {
    if (!import.meta.client) return;

    for (const [key, target] of [
      [BEAT_KEY, beats],
      [KIT_KEY, kits],
    ] as const) {
      const stored = localStorage.getItem(key);
      if (!stored) continue;

      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) target.value = parsed;
      }
      catch {
        localStorage.removeItem(key);
      }
    }
  }

  function addBeat(beat: Beat): boolean {
    if (beats.value.some(item => item.id === beat.id)) return false;
    beats.value.push({ ...beat, Purchase: "BSC" });
    persist();
    return true;
  }

  function addKit(kit: Drumkit): boolean {
    if (kits.value.some(item => item.id === kit.id)) return false;
    kits.value.push({ ...kit });
    persist();
    return true;
  }

  function removeBeat(id: number) {
    beats.value = beats.value.filter(item => item.id !== id);
    persist();
  }

  function removeKit(id: number) {
    kits.value = kits.value.filter(item => item.id !== id);
    persist();
  }

  function setLicense(id: number, code: LicenseCode) {
    const beat = beats.value.find(item => item.id === id);
    if (!beat) return;
    beat.Purchase = code;
    persist();
  }

  function clear() {
    beats.value = [];
    kits.value = [];
    persist();
  }

  return {
    beats,
    kits,
    count,
    kitTotal,
    isEmpty,
    hydrate,
    addBeat,
    addKit,
    removeBeat,
    removeKit,
    setLicense,
    clear,
  };
});
