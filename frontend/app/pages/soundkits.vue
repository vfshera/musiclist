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
  <div class="mt-[60px] flex min-h-[83vh] w-full items-start justify-center py-4 max-[761px]:mt-[56px]">
    <div class="flex min-h-[80vh] w-3/4 flex-col rounded-[10px] bg-white max-[1024px]:w-[92%] max-[761px]:w-[96%]">
      <div class="flex items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3 max-[761px]:flex-col max-[761px]:items-stretch">
        <h3 class="m-0 text-[1.75rem] font-medium">Drumkits</h3>
        <SearchInput v-model="search" placeholder="Search Drumkit ..." />
      </div>

      <div
        class="flex flex-1 flex-wrap px-3 pt-3"
        :class="drumkits.length === 1 ? 'justify-center' : 'justify-between'"
      >
        <div v-if="pending" class="flex w-full justify-center p-12">
          <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-accent border-y-transparent" aria-label="Loading" />
        </div>

        <EmptyState
          v-else-if="error"
          title="Could not load drumkits"
          message="Please try again."
        />

        <template v-else>
          <DrumkitCard
            v-for="kit in searchableDrumkits"
            :key="kit.id"
            :kit="kit"
            @view="viewDrumkit"
          />

          <EmptyState
            v-if="!searchableDrumkits.length"
            title="No drumkits found"
            :message="
              search
                ? `Nothing matches &quot;${search}&quot;.`
                : 'There are no drumkits yet.'
            "
          />
        </template>
      </div>

      <div class="flex justify-end px-4 pb-2">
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
