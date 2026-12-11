<script setup lang="ts">
import type { GalleryImage, Paginated } from "#shared/types";

definePageMeta({
  name: "gallery",
  layout: "default",
});

useSeo(
  "Gallery",
  "A visual index of covers, plates, and artwork from the Musiclist archive.",
);

const route = useRoute();
const router = useRouter();

const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
});

const { data, pending, error } = await useFetch<Paginated<GalleryImage>>(
  "/api/gallery",
  {
    key: "front-gallery",
    query: { page },
    watch: [page],
  },
);

const images = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);

function changePage(next: number) {
  router.push({ query: { page: next } });

  if (import.meta.client) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
}
</script>

<template>
  <div class="min-h-screen bg-ink pb-16 pt-[60px] text-paper">
    <StoreContainer class="py-10 md:py-16">
      <div class="flex flex-col gap-6 border-b border-white/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 class="mt-0 font-display text-[clamp(3rem,7vw,5.8rem)] uppercase leading-[0.88] text-paper">
            Frames from the archive.
          </h1>
        </div>
        <p class="m-0 max-w-[38ch] text-sm leading-relaxed text-paper/65">
          Covers, plates, and visual notes from the Musiclist catalog. No captions beyond the plate number.
        </p>
      </div>

      <div
        v-if="pending && !images.length"
        class="py-20 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-smoke"
      >
        Loading the plates…
      </div>

      <div
        v-else-if="error"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          The archive did not load.
        </p>
        <button
          type="button"
          class="mt-5 h-11 border border-paper/30 px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-paper hover:border-accent hover:text-accent"
          @click="changePage(page)"
        >
          Try again
        </button>
      </div>

      <div
        v-else-if="!images.length"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          No plates yet.
        </p>
      </div>

      <div
        v-else
        class="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4"
      >
        <figure
          v-for="(image, index) in images"
          :key="image.id"
          class="m-0 border border-white/15 bg-ink-2"
        >
          <img
            :src="image.img_url"
            :alt="`Gallery plate ${(meta?.from ?? 1) + index}`"
            class="aspect-square w-full object-cover"
            loading="lazy"
          >
          <figcaption class="flex items-center justify-between gap-3 border-t border-white/15 px-3 py-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-paper">
            Plate {{ String((meta?.from ?? 1) + index).padStart(2, "0") }}
            <span
              class="h-1.5 w-1.5 bg-accent"
              aria-hidden="true"
            />
          </figcaption>
        </figure>
      </div>

      <div
        v-if="meta && meta.last_page > 1"
        class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6"
      >
        <button
          type="button"
          class="flex h-11 items-center gap-2 border border-paper/30 px-4 font-mono text-[9px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
          :disabled="meta.current_page <= 1"
          @click="changePage(meta.current_page - 1)"
        >
          <Icon
            name="lucide:arrow-left"
            class="size-3.5"
            aria-hidden="true"
          />
          Previous
        </button>

        <p class="m-0 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
          Page {{ meta.current_page }} / {{ meta.last_page }}
        </p>

        <button
          type="button"
          class="flex h-11 items-center gap-2 border border-paper/30 px-4 font-mono text-[9px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
          :disabled="meta.current_page >= meta.last_page"
          @click="changePage(meta.current_page + 1)"
        >
          Next
          <Icon
            name="lucide:arrow-right"
            class="size-3.5"
            aria-hidden="true"
          />
        </button>
      </div>

      <div class="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
        <NuxtLink
          to="/"
          class="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/65 hover:text-accent"
        >
          &larr; Back to the store
        </NuxtLink>
        <NuxtLink
          to="/beats"
          class="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/65 hover:text-accent"
        >
          Dig the crate &rarr;
        </NuxtLink>
      </div>
    </StoreContainer>
  </div>
</template>
