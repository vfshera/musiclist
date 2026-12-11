<script setup lang="ts">
import type { Beat, Paginated } from "#shared/types";

definePageMeta({
  name: "allBeats",
  layout: "default",
});

useSeo(
  "Beats",
  "The full Musiclist beat crate. Preview every cut and add a Basic, Premium, or Unlimited license.",
);

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const catalog = useCatalog();
const toast = useToast();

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

const { data, pending, error } = await useFetch<Paginated<Beat>>("/api/beats", {
  key: "front-beats",
  query: { page, q: appliedSearch },
  watch: [page, appliedSearch],
});

const beats = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
const basicPrice = computed(() => catalog.basicPrice?.amount ?? null);
const firstIndex = computed(() => meta.value?.from ?? 1);
const searching = computed(() => appliedSearch.value.length > 0);
const resultCount = computed(() => meta.value?.total ?? beats.value.length);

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

async function addBeat(track: Beat) {
  try {
    if (!(await cart.addBeat(track))) {
      toast.info(`${track.title} is already in your crate.`);
      return;
    }

    toast.success(`${track.title} added with the Basic license.`);
  }
  catch (error) {
    toast.error(apiErrorMessage(error, "Could not add that beat to your crate."));
  }
}

function beatBasicPrice(track: Beat): string | null {
  const amount = track.licenses?.BSC?.amount;
  if (typeof amount === "number") return String(amount);
  return catalog.basicPrice?.amount ?? null;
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
        <span class="text-paper/70">Beats</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
        <div>
          <h1 class="mt-0 font-display text-[clamp(3rem,7vw,5.8rem)] uppercase leading-[0.88] text-paper">
            Every cut,<br>
            catalogued.
          </h1>
        </div>

        <div class="lg:pb-1">
          <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65">
            Preview any beat in the docked player. Basic, Premium, and Unlimited licenses are priced in the catalog and carried into your crate.
          </p>

          <dl class="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-4">
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                {{ searching ? "Matches" : "In the catalog" }}
              </dt>
              <dd class="mt-1 font-display text-2xl leading-none text-paper">
                {{ String(resultCount).padStart(2, "0") }}
              </dd>
            </div>
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                Basic from
              </dt>
              <dd class="mt-1 font-display text-2xl leading-none text-paper">
                {{ basicPrice ? `$${basicPrice}` : "—" }}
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
          <span class="sr-only">Search the crate</span>
          <input
            v-model="search"
            type="search"
            placeholder="Search title, tag, or key"
            class="h-11 w-full border-0 bg-transparent font-mono text-[10px] uppercase tracking-[0.06em] text-paper placeholder:text-smoke focus-visible:outline-none"
          >
        </label>

        <p class="m-0 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
          <template v-if="searching">
            {{ resultCount }} {{ resultCount === 1 ? "match" : "matches" }}
          </template>
          <template v-else>
            {{ resultCount }} cuts in the crate
          </template>
        </p>
      </div>

      <div
        v-if="pending && !beats.length"
        class="py-20 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-smoke"
      >
        Loading the crate…
      </div>

      <div
        v-else-if="error"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          The crate did not load.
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
        v-else-if="!beats.length && searching"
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
        v-else-if="!beats.length"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          No beats in the crate yet.
        </p>
      </div>

      <template v-else>
        <div class="mt-2 hidden border-b border-white/10 pb-2 font-mono text-[8px] uppercase tracking-[0.18em] text-smoke md:grid md:grid-cols-[44px_52px_minmax(0,1fr)_150px_180px] md:gap-4 xl:grid-cols-[44px_52px_minmax(0,1fr)_150px_180px_180px]">
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span>Title / Catalog</span>
          <span>BPM / Key</span>
          <span class="hidden xl:block">Tags</span>
          <span class="text-right">License</span>
        </div>

        <div>
          <CrateRow
            v-for="(track, index) in beats"
            :key="track.id"
            :beat="track"
            :index="firstIndex + index"
            :price="beatBasicPrice(track)"
            @add="addBeat"
          />
        </div>
      </template>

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
          to="/kits"
          class="group flex items-center justify-between gap-4 border border-white/15 bg-ink-2 p-5 transition-colors duration-150 hover:border-accent"
        >
          <span>
            <span class="block font-display text-[1.8rem] uppercase leading-none text-paper">Drumkits</span>
          </span>
          <Icon
            name="lucide:arrow-up-right"
            class="size-5 text-paper transition-colors duration-150 group-hover:text-accent"
            aria-hidden="true"
          />
        </NuxtLink>

        <NuxtLink
          to="/notes"
          class="group flex items-center justify-between gap-4 border border-white/15 bg-ink-2 p-5 transition-colors duration-150 hover:border-accent"
        >
          <span>
            <span class="block font-display text-[1.8rem] uppercase leading-none text-paper">Studio notes</span>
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
