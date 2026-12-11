<script setup lang="ts">
import type { Drumkit, Paginated } from "#shared/types";

definePageMeta({
  name: "allKits",
  layout: "default",
});

useSeo(
  "Drumkits",
  "Original drumkit collections from Musiclist. Preview every kit and take the pack that fits the session.",
);

const route = useRoute();
const router = useRouter();

const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
});

const search = ref("");
const appliedSearch = ref("");
let searchTimer: ReturnType<typeof setTimeout> | undefined;

watch(search, (value) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const next = value.trim();
    if (next === appliedSearch.value) return;

    appliedSearch.value = next;

    if (page.value !== 1) {
      router.replace({ query: { ...route.query, page: undefined } });
    }
  }, 180);
});

onBeforeUnmount(() => clearTimeout(searchTimer));

const { data, pending, error } = await useFetch<Paginated<Drumkit>>(
  "/api/drumkits",
  {
    key: "front-drumkits",
    query: { page, q: appliedSearch },
    watch: [page, appliedSearch],
  },
);

const kits = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
const searching = computed(() => appliedSearch.value.length > 0);
const resultCount = computed(() => meta.value?.total ?? kits.value.length);

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } });

  if (import.meta.client) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
}

function clearSearch() {
  search.value = "";
  appliedSearch.value = "";
}

function viewKit(kit: Drumkit) {
  navigateTo(`/kits/${kit.handle ?? kit.id}`);
}
</script>

<template>
  <div class="min-h-screen bg-ink pb-20 pt-[60px] text-paper">
    <StoreContainer class="py-10 md:py-16">
      <nav
        aria-label="Breadcrumb"
        class="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke"
      >
        <NuxtLink
          to="/"
          class="transition-colors duration-150 hover:text-paper"
        >Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">Drumkits</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
        <div>
          <h1 class="mt-0 font-display text-[clamp(3rem,7vw,5.8rem)] uppercase leading-[0.88] text-paper">
            The kit<br>
            room.
          </h1>
        </div>

        <div class="lg:pb-1">
          <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65">
            Drumkits built for the next take. Preview the pocket here, then open the kit for the full pack and download.
          </p>

          <dl class="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-4">
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                {{ searching ? "Matches" : "In the room" }}
              </dt>
              <dd class="mt-1 font-display text-2xl leading-none text-paper">
                {{ String(resultCount).padStart(2, "0") }} {{ resultCount === 1 ? "kit" : "kits" }}
              </dd>
            </div>
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                Preview
              </dt>
              <dd class="mt-1 font-display text-2xl leading-none text-paper">
                On demand
              </dd>
            </div>
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                Free packs
              </dt>
              <dd class="mt-1 font-display text-2xl leading-none text-paper">
                Marked
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="mt-6 flex flex-col gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <label class="flex w-full max-w-[380px] items-center gap-3 border border-white/20 bg-ink-2 px-3">
          <Icon
            name="lucide:search"
            class="size-4 shrink-0 text-smoke"
            aria-hidden="true"
          />
          <span class="sr-only">Search drumkits</span>
          <input
            v-model="search"
            type="search"
            placeholder="Search kit or style"
            class="h-11 w-full border-0 bg-transparent font-mono text-[10px] uppercase tracking-[0.06em] text-paper placeholder:text-smoke focus-visible:outline-none"
          >
        </label>

        <p class="m-0 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
          <template v-if="searching">
            {{ resultCount }} {{ resultCount === 1 ? "match" : "matches" }}
          </template>
          <template v-else>
            {{ resultCount }} {{ resultCount === 1 ? "kit" : "kits" }} in the room
          </template>
        </p>
      </div>

      <div
        v-if="pending && !kits.length"
        class="py-20 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-smoke"
      >
        Loading the kit room…
      </div>

      <div
        v-else-if="error"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          The kit room did not load.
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
        v-else-if="!kits.length && searching"
        class="border-b border-white/12 py-16 text-center"
      >
        <p class="m-0 font-display text-3xl uppercase text-paper">
          Nothing matches that search.
        </p>
        <button
          type="button"
          class="mt-5 h-11 border border-paper/30 px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
          @click="clearSearch"
        >
          Clear the search
        </button>
      </div>

      <div
        v-else-if="!kits.length"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          No kits in the room yet.
        </p>
      </div>

      <div
        v-else
        class="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-4"
      >
        <KitCard
          v-for="kit in kits"
          :key="kit.id"
          :kit="kit"
          @view="viewKit"
        />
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

      <div class="mt-12 grid gap-3 border-t border-white/15 pt-8 sm:grid-cols-2">
        <NuxtLink
          to="/beats"
          class="group flex items-center justify-between gap-4 border border-white/15 bg-ink-2 p-5 transition-colors duration-150 hover:border-accent"
        >
          <span>
            <span class="block font-display text-[1.8rem] uppercase leading-none text-paper">Beats</span>
          </span>
          <Icon
            name="lucide:arrow-up-right"
            class="size-5 text-paper transition-colors duration-150 group-hover:text-accent"
            aria-hidden="true"
          />
        </NuxtLink>

        <NuxtLink
          to="/gallery"
          class="group flex items-center justify-between gap-4 border border-white/15 bg-ink-2 p-5 transition-colors duration-150 hover:border-accent"
        >
          <span>
            <span class="block font-display text-[1.8rem] uppercase leading-none text-paper">Gallery</span>
          </span>
          <Icon
            name="lucide:arrow-up-right"
            class="size-5 text-paper transition-colors duration-150 group-hover:text-accent"
            aria-hidden="true"
          />
        </NuxtLink>
      </div>
    </StoreContainer>
  </div>
</template>
