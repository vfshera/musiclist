<script setup lang="ts">
import type { Drumkit, Paginated } from "#shared/types";

definePageMeta({
  name: "allDrumkits",
  layout: "default",
});

useSeo("Drumkits");

const route = useRoute();
const router = useRouter();

const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
});

const { data, pending, error } = await useFetch<Paginated<Drumkit>>(
  "/api/drumkits",
  {
    key: "front-drumkits",
    query: { page },
    watch: [page],
  },
);

const drumkits = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);

const search = ref("");
const searchableDrumkits = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return drumkits.value;

  return drumkits.value.filter(drumkit =>
    drumkit.title.toLowerCase().includes(term),
  );
});

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewDrumkit(kit: Drumkit) {
  router.push(`/drumkit/show/${kit.id}/${slugify(kit.title)}`);
}
</script>

<template>
  <div class="front-drumkits">
    <div class="frontkits-container">
      <div class="drumkit-menu px-3 py-3">
        <h3>Drumkits</h3>
        <SearchInput v-model="search" placeholder="Search Drumkit ..." />
      </div>

      <div
        class="px-3 pt-3 frontkits"
        :class="{
          'd-flex justify-content-between': drumkits.length > 2,
          'd-flex justify-content-center': drumkits.length === 1,
        }"
      >
        <div v-if="pending" class="page-loading">
          <div class="lds-dual-ring" />
        </div>

        <EmptyState
          v-else-if="error"
          title="Could not load drumkits"
          message="Please try again."
        />

        <template v-else>
          <a
            v-for="kit in searchableDrumkits"
            :key="kit.id"
            href="#"
            class="mobile-kit"
            :class="{ 'm-2': drumkits.length === 2 }"
            @click.prevent="viewDrumkit(kit)"
          >
            <figure
              class="col-xs-12"
              :style="{ backgroundImage: `url(${kit.image})` }"
            >
              <div :class="kit.isFree ? 'free' : 'date'">
                <span class="card-date-day">{{ kit.dprice }}</span>
              </div>
              <figcaption>
                <h4><span>{{ kit.title }}</span></h4>
                <p>{{ kit.type }}</p>
              </figcaption>
            </figure>
          </a>

          <EmptyState
            v-if="!searchableDrumkits.length"
            title="No drumkits found"
            :message="
              search
                ? `Nothing matches “${search}”.`
                : 'There are no drumkits yet.'
            "
          />
        </template>
      </div>

      <div class="drumkit-controls px-4">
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
.front-drumkits {
  margin-top: 60px;
  width: 99.5vw;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 1rem 0;
}

.frontkits-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 75%;
  min-height: 80vh;
  background-color: #ffffff;
  box-shadow: #11111122;
}

.drumkit-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-bottom: 3px #11111155 solid;
}

.drumkit-menu h3 {
  margin: 0;
}

.frontkits {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  flex: 1;
}

.frontkits .mobile-kit {
  text-decoration: none;
}

.drumkit-controls {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}

.page-loading {
  display: flex;
  justify-content: center;
  padding: 3rem;
  width: 100%;
}

.lds-dual-ring {
  display: inline-block;
  width: 80px;
  height: 80px;
}

.lds-dual-ring::after {
  content: ' ';
  display: block;
  width: 64px;
  height: 64px;
  margin: 8px;
  border-radius: 50%;
  border: 6px solid orangered;
  border-color: orangered transparent orangered transparent;
  animation: lds-dual-ring 1.2s linear infinite;
}

@keyframes lds-dual-ring {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

@media (max-width: 1024px) {
  .frontkits-container {
    width: 92%;
  }
}

@media (max-width: 760px) {
  .front-drumkits {
    margin-top: 56px;
  }

  .frontkits-container {
    width: 96%;
  }

  .drumkit-menu {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
