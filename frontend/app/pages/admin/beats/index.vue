<script setup lang="ts">
import type { BeatAdmin, BeatFormPayload, Paginated } from "#shared/types";

definePageMeta({
  name: "adminBeats",
  layout: "admin",
  middleware: "auth",
});

useSeo("Admin Beats");

const router = useRouter();
const catalog = useCatalog();
const toast = useToast();

const page = ref(1);

const { data, pending, refresh } = await useFetch<Paginated<BeatAdmin>>(
  "/api/admin/beats",
  {
    key: "admin-beats",
    query: { page },
    watch: [page],
  },
);

const beats = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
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

const addOpen = ref(false);
const licenseOpen = ref(false);
const submitting = ref(false);
const newPriceAmount = ref("");

function changePage(next: number) {
  page.value = next;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewBeat(beat: BeatAdmin) {
  const title = slugify(beat.title);
  router.push(`/admin/beats/${beat.id}/${title}`);
}

async function createNew(payload: BeatFormPayload) {
  submitting.value = true;

  try {
    const message = await createBeat(payload);
    toast.success(message);
    addOpen.value = false;
    await refresh();
  }
  catch {
    toast.error("Please Try Again!");
  }
  finally {
    submitting.value = false;
  }
}

async function savePrice(id: number) {
  if (!newPriceAmount.value) {
    toast.error("Enter A Price First!");
    return;
  }

  try {
    const message = await catalog.savePrice(id, newPriceAmount.value);
    toast.success(message);
    newPriceAmount.value = "";
  }
  catch {
    toast.error("Price Update Failed!");
  }
}
</script>

<template>
  <div class="beats">
    <div class="beats-container">
      <div class="beat-menu px-3 py-3">
        <h3>Beats</h3>
        <SearchInput v-model="search" placeholder="Search Beats ..." />
        <div class="btns">
          <button
            class="btn btn-primary rounded-pill new-btn"
            @click="addOpen = true"
          >
            <span class="ti-pencil-alt mr-2" />NEW
          </button>
          <button
            class="btn btn-success rounded-pill price-btn"
            aria-label="Edit license prices"
            @click="licenseOpen = true"
          >
            <span class="ti-money mr-2" />
          </button>
        </div>
      </div>

      <div class="beat-cards px-3 pt-3">
        <div id="labels" class="track-labels row">
          <div id="cover" class="col-md-1">COVER</div>
          <div id="title" class="col-md-4">TITLE</div>
          <div id="bpm" class="col-md-2">BPM &amp; KEY</div>
          <div id="actions" class="col-md-4 text-center">TAGS</div>
          <div id="price" class="col-md-1 text-center">LICENSE</div>
        </div>

        <LoadingSkeleton v-if="pending" :rows="6" />

        <template v-else>
          <button
            v-for="track in searchableBeats"
            :key="track.id"
            type="button"
            class="track beat row"
            @click="viewBeat(track)"
          >
            <div class="col-md-1">
              <img
                class="cover"
                :src="track.cover"
                :alt="track.title"
                height="50"
                width="50"
              >
            </div>
            <div class="col-md-4 title-container">
              <span class="title">{{ track.title }}</span>
            </div>
            <div class="col-md-2">
              <span class="bpm">{{ track.bpmkey }}</span>
            </div>
            <div class="col-md-4 text-center track-tags">
              <span v-for="tag in track.tags.split(',')" :key="tag">
                #{{ tag }}
              </span>
            </div>
            <div class="col-md-1 text-center">
              <p v-if="!track.isPaid" class="free-price">
                <span class="price-amount">FREE</span>
              </p>
              <p v-else class="price">
                <i class="ti-lock" aria-hidden="true" />
                <span class="price-amount">
                  ${{ catalog.basicPrice?.amount ?? '—' }}
                </span>
              </p>
            </div>
          </button>

          <EmptyState
            v-if="!searchableBeats.length"
            title="No beats found"
            :message="search ? `Nothing matches “${search}”.` : 'Add your first beat.'"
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

    <BaseModal v-model:open="licenseOpen" title="License">
      <div
        v-for="price in catalog.prices"
        :key="price.id"
        class="license-row row align-items-center mb-2"
      >
        <span class="name col-md-4">{{ price.name }}</span>
        <span class="amount col-md-2">${{ price.amount }}</span>
        <label class="sr-only" :for="`price-${price.id}`">New price</label>
        <input
          :id="`price-${price.id}`"
          v-model="newPriceAmount"
          type="text"
          class="form-control col-md-4"
          placeholder="Enter Price"
        >
        <button
          type="button"
          class="license-save col-md-2"
          :aria-label="`Save ${price.name} price`"
          @click="savePrice(price.id)"
        >
          &check;
        </button>
      </div>
    </BaseModal>

    <BaseModal v-model:open="addOpen" title="Add Beat" size="lg">
      <BeatForm
        :submitting="submitting"
        submit-label="Post"
        @submit="createNew"
      >
        <template #actions="{ submitting: busy }">
          <button type="button" class="btn btn-secondary" @click="addOpen = false">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="busy">
            {{ busy ? 'Posting...' : 'Post' }}
          </button>
        </template>
      </BeatForm>
    </BaseModal>
  </div>
</template>

<style scoped>
.beats {
  width: 80.5vw;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 0;
}

.beats-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 98%;
  min-height: 80vh;
  background-color: #ffffff;
}

.beat-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-bottom: 3px #11111155 solid;
}

.btns {
  display: flex;
  gap: 0.5rem;
}

.new-btn {
  width: 100px;
}

.new-btn:hover {
  font-weight: bold;
}

.price-btn {
  width: 40px;
}

.beat-cards {
  display: flex;
  flex-direction: column;
  background-color: #ebecf1;
  flex: 1;
}

.track-labels {
  background-color: #c6c8ca22;
  margin: 2px 0;
  padding: 3px;
  border-radius: 3px;
  font-weight: bold;
}

.beat {
  background-color: white;
  margin: 2px 0;
  padding: 3px;
  border: 0;
  width: 100%;
  text-align: left;
  display: flex;
  align-items: center;
  border-radius: 3px;
  cursor: pointer;
}

.beat:hover {
  background: linear-gradient(145deg, #ffffffaa, #ffffffee);
  box-shadow: 3px 3px 5px #ebecf2, -3px -3px 5px #ebecf2;
}

.cover {
  height: 50px;
  width: 50px;
  object-fit: cover;
}

.track-tags {
  font-size: 0.75rem;
}

.track-tags span {
  color: white;
  background-color: #908887;
  padding: 3px 7px;
  margin: 0 3px;
  border-radius: 5px;
  display: inline-block;
}

.price {
  height: 20%;
  font-size: 13px;
  text-align: center;
  margin: 0;
  color: #111;
}

.free-price {
  height: 20%;
  font-size: 13px;
  text-align: center;
  margin: 0;
}

.price-amount {
  font-size: 20px;
}

.beat-controls {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}

.license-row {
  margin: 0;
}

.license-save {
  border: 0;
  background: transparent;
  font-size: 1.4rem;
  cursor: pointer;
}

@media (max-width: 1024px) {
  .beats {
    width: 92vw;
  }
}

@media (max-width: 760px) {
  .beat-menu {
    flex-wrap: wrap;
  }

  .track-labels {
    display: none;
  }

  .track-tags {
    display: none;
  }
}
</style>
