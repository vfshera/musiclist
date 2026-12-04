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
  <div class="front-beats">
    <div class="front-beats-container">
      <div class="beat-menu px-3 py-3">
        <h3>Beats</h3>
        <SearchInput v-model="search" placeholder="Search Beats ..." />
      </div>

      <div class="front-beat-cards px-2 pt-2">
        <div v-if="pending" class="page-loading">
          <div class="lds-dual-ring" />
        </div>

        <EmptyState
          v-else-if="error"
          title="Could not load beats"
          message="Please try again."
        />

        <template v-else>
          <div id="labels" class="track-labels row">
            <div id="cover" class="col-md-1">COVER</div>
            <div id="title" class="col-md-4">TITLE</div>
            <div id="bpm" class="col-md-2">BPM &amp; KEY</div>
            <div id="actions" class="col-md-4">TAGS</div>
            <div id="price" class="col-md-1 text-center">LICENSE</div>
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
            :message="search ? `Nothing matches “${search}”.` : 'There are no beats yet.'"
          />
        </template>
      </div>

      <div class="beat-controls px-4">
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

<style scoped>
.front-beats {
  margin-top: 60px;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem 0;
}

.front-beats-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 75%;
  min-height: 70vh;
}

.beat-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 3px #11111155 solid;
  gap: 1rem;
}

.beat-menu h3 {
  margin: 0;
}

.front-beat-cards {
  display: flex;
  flex-direction: column;
  background-color: #ebecf111;
}

.track-labels {
  background-color: #c6c8ca22;
  margin: 2px 0;
  padding: 3px;
  display: flex;
  align-items: center;
  border-radius: 3px;
  font-weight: bold;
}

.beat-controls {
  display: flex;
  justify-content: flex-end;
}

.page-loading {
  display: flex;
  justify-content: center;
  padding: 3rem;
}

@media (max-width: 1024px) {
  .front-beats-container {
    width: 90%;
  }
}

@media (max-width: 760px) {
  .front-beats {
    margin-top: 56px;
  }

  .front-beats-container {
    width: 96%;
  }

  .beat-menu {
    flex-direction: column;
    align-items: stretch;
  }

  .track-labels {
    display: none;
  }
}
</style>
