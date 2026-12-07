<script setup lang="ts">
import type { Beat, Paginated } from "#shared/types";

definePageMeta({
  name: "allTracks",
  layout: "default",
});

useSeo("Beats");

const route = useRoute();
const router = useRouter();
const player = usePlayerStore();
const cart = useCartStore();
const catalog = useCatalog();
const { user } = useUserSession();
const toast = useToast();

const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
});

const { data, pending, error } = await useFetch<Paginated<Beat>>("/api/beats", {
  key: "front-beats",
  query: { page },
  watch: [page],
});

const beats = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
const basicPrice = computed(() => catalog.basicPrice?.amount ?? null);

const search = ref("");
const searchableBeats = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return beats.value;

  return beats.value.filter(
    beat =>
      beat.title.toLowerCase().includes(term)
      || beat.tags.toLowerCase().includes(term),
  );
});

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function playTrack(track: Beat) {
  player.play({ title: track.title, cover: track.cover, sample: track.sample });
}

function addBeat(track: Beat) {
  if (!cart.addBeat(track)) {
    toast.error("Beat Already In Cart");
    return;
  }
  toast.success("Beat Added To Cart!");
}

function viewBeat(track: Beat) {
  const title = track.title.toLowerCase().replace(/ /g, "-");
  navigateTo(`/admin/beats/${track.id}/${title}`);
}
</script>

<template>
  <div class="mt-[60px] flex min-h-[83vh] items-start justify-center py-8 max-[761px]:mt-[56px]">
    <div class="flex min-h-[70vh] w-3/4 flex-col rounded-[10px] max-[1024px]:w-[90%] max-[761px]:w-[96%]">
      <div class="flex items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3 max-[761px]:flex-col max-[761px]:items-stretch">
        <h3 class="m-0 text-[1.75rem] font-medium">Beats</h3>
        <SearchInput v-model="search" placeholder="Search Beats ..." />
      </div>

      <div class="flex flex-col bg-[#ebecf111] px-2 pt-2">
        <div v-if="pending" class="flex justify-center p-12">
          <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-[#111] border-t-transparent" aria-label="Loading" />
        </div>

        <EmptyState
          v-else-if="error"
          title="Could not load beats"
          message="Please try again."
        />

        <template v-else>
          <div class="my-[2px] flex items-center rounded-[3px] bg-[#c6c8ca22] p-[3px] font-bold max-[761px]:hidden">
            <div class="w-[8.333%]">COVER</div>
            <div class="w-[33.333%]">TITLE</div>
            <div class="w-[16.666%]">BPM &amp; KEY</div>
            <div class="w-[33.333%]">TAGS</div>
            <div class="w-[8.333%] text-center">LICENSE</div>
          </div>

          <TrackCard
            v-for="track in searchableBeats"
            :key="track.id"
            :beat="track"
            :price="basicPrice"
            :show-view="user?.access === '0'"
            @play="playTrack"
            @add="addBeat"
            @view="viewBeat"
          />

          <EmptyState
            v-if="!searchableBeats.length"
            title="No beats found"
            :message="search ? `Nothing matches &quot;${search}&quot;.` : 'There are no beats yet.'"
          />
        </template>
      </div>

      <div class="flex justify-end px-4">
        <PaginationControls
          v-if="meta"
          :current-page="meta.current_page"
          :last-page="meta.last_page"
          :disabled="pending"
          @change="changePage"
        />
      </div>
    </div>
  </div>
</template>
