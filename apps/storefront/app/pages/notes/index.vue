<script setup lang="ts">
import type { Blog, Paginated } from "#shared/types";

definePageMeta({
  name: "allNotes",
  layout: "default",
});

useSeo(
  "Notes",
  "Studio notes from Musiclist on production, mixing, sampling, and building a record.",
);

const route = useRoute();
const router = useRouter();

const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
});

const { data, pending, error } = await useFetch<Paginated<Blog>>("/api/blogs", {
  key: "front-blogs",
  query: { page },
  watch: [page],
});

const notes = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
const featured = computed(() => notes.value[0] ?? null);
const rest = computed(() => notes.value.slice(1));

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } });

  if (import.meta.client) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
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
        <span class="text-paper/70">Notes</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
        <div>
          <h1 class="mt-0 font-display text-[clamp(3rem,7vw,5.8rem)] uppercase leading-[0.88] text-paper">
            Notes from<br>
            the room.
          </h1>
        </div>

        <div class="lg:pb-1">
          <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65">
            Process, mixes, and the decisions behind the records. Written between sessions, not for a content calendar.
          </p>
          <p class="mt-5 border-t border-white/15 pt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
            {{ String(meta?.total ?? notes.length).padStart(2, "0") }} notes in the archive
          </p>
        </div>
      </div>

      <div
        v-if="pending && !notes.length"
        class="py-20 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-smoke"
      >
        Reading the archive…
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
        v-else-if="!notes.length"
        class="py-20 text-center"
      >
        <p class="font-display text-3xl uppercase text-paper">
          No notes yet.
        </p>
      </div>

      <template v-else>
        <article
          v-if="featured"
          class="group mt-8 grid gap-6 border-b border-white/15 pb-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12"
        >
          <NuxtLink
            :to="notePath(featured)"
            class="relative block overflow-hidden border border-white/15"
            tabindex="-1"
            aria-hidden="true"
          >
            <img
              :src="featured.image"
              :alt="`${featured.title} artwork`"
              class="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              eager
            >
            <span class="absolute left-4 top-4 bg-paper px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-ink">
              Latest note
            </span>
          </NuxtLink>

          <div>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
              <span class="text-accent">{{ featured.category }}</span>
              <span aria-hidden="true">/</span>
              <span>{{ noteDate(featured.created_at) }}</span>
            </div>
            <h2 class="mt-3 font-display text-[clamp(2.2rem,4.5vw,3.4rem)] uppercase leading-[0.92] text-paper">
              <NuxtLink
                :to="notePath(featured)"
                class="transition-colors duration-150 hover:text-accent"
              >
                {{ featured.title }}
              </NuxtLink>
            </h2>
            <p class="mt-4 max-w-[54ch] text-sm leading-relaxed text-paper/65">
              {{ noteExcerpt(featured.content, 260) }}
            </p>
            <NuxtLink
              :to="notePath(featured)"
              class="mt-6 inline-flex h-12 items-center gap-2 border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
            >
              Read the note
              <Icon
                name="lucide:arrow-right"
                class="size-4"
                aria-hidden="true"
              />
            </NuxtLink>
          </div>
        </article>

        <div
          v-if="rest.length"
          class="mt-2"
        >
          <div class="hidden border-b border-white/10 pb-2 font-mono text-[8px] uppercase tracking-[0.18em] text-smoke md:grid md:grid-cols-[56px_130px_minmax(0,1fr)_auto] md:gap-4">
            <span>No.</span>
            <span>Filed</span>
            <span>Note</span>
            <span class="text-right">Read</span>
          </div>

          <NuxtLink
            v-for="(note, index) in rest"
            :key="note.id"
            :to="notePath(note)"
            class="group grid gap-1 border-b border-white/12 py-5 transition-colors duration-150 hover:bg-white/[0.03] md:grid-cols-[56px_130px_minmax(0,1fr)_auto] md:items-center md:gap-4"
          >
            <span class="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-smoke md:block">
              {{ String((meta?.from ?? 1) + index + 1).padStart(2, "0") }}
            </span>

            <span class="font-mono text-[9px] uppercase tracking-[0.1em] text-smoke">
              {{ noteDate(note.created_at) }} / {{ note.category }}
            </span>

            <span class="min-w-0">
              <span class="block text-lg font-semibold leading-tight text-paper transition-colors duration-150 group-hover:text-accent">
                {{ note.title }}
              </span>
              <span class="mt-1 block max-w-[72ch] truncate text-[0.82rem] leading-relaxed text-paper/55">
                {{ noteExcerpt(note.content, 150) }}
              </span>
            </span>

            <span class="hidden h-10 w-10 items-center justify-center border border-white/15 text-paper transition-colors duration-150 group-hover:border-accent group-hover:text-accent md:flex">
              <Icon
                name="lucide:arrow-up-right"
                class="size-4"
                aria-hidden="true"
              />
            </span>
          </NuxtLink>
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
      </div>
    </StoreContainer>
  </div>
</template>
