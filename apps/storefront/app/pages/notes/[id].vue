<script setup lang="ts">
import type { Blog, Paginated } from "#shared/types";

definePageMeta({
  name: "noteDetail",
  layout: "default",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const id = computed(() => Number(route.params.id));

const { data: post, error } = await useFetch<Blog>(
  () => `/api/blogs/${id.value}`,
  { key: "note-detail", watch: [id] },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage ?? "Note not found",
  });
}

const { data: blogPage } = await useFetch<Paginated<Blog>>("/api/blogs", {
  key: "note-related",
  query: { page: 1 },
});

const related = computed(() =>
  (blogPage.value?.data ?? [])
    .filter(note => note.id !== id.value)
    .slice(0, 3),
);

const excerpt = computed(() =>
  post.value ? noteExcerpt(post.value.content, 180) : "",
);

const published = computed(() =>
  post.value ? noteDate(post.value.created_at) : "",
);

const pageTitle = computed(() =>
  post.value ? `${post.value.title} — Note - Musiclist` : "Note - Musiclist",
);

useSeoMeta({
  title: () => pageTitle.value,
  description: () => excerpt.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => excerpt.value,
  ogImage: () => post.value?.image,
});
</script>

<template>
  <div class="min-h-screen bg-ink pb-16 pt-[60px] text-paper">
    <StoreContainer
      v-if="post"
      class="py-8 md:py-12"
    >
      <nav
        aria-label="Breadcrumb"
        class="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke"
      >
        <NuxtLink
          to="/"
          class="transition-colors duration-150 hover:text-paper"
        >Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink
          to="/notes"
          class="transition-colors duration-150 hover:text-paper"
        >Notes</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">{{ published }}</span>
      </nav>

      <header class="mt-8 border-b border-white/15 pb-8">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-[0.14em]">
          <span class="text-accent">{{ post.category }}</span>
          <span
            class="text-smoke"
            aria-hidden="true"
          >/</span>
          <span class="text-smoke">{{ published }}</span>
        </div>

        <h1 class="mt-4 max-w-[18ch] font-display text-[clamp(2.8rem,6.4vw,5.4rem)] uppercase leading-[0.9] text-paper">
          {{ post.title }}
        </h1>
      </header>

      <figure class="mt-8 border border-white/15 bg-ink-2 p-2 md:p-3">
        <img
          :src="post.image"
          :alt="`${post.title} artwork`"
          class="aspect-[16/8] w-full object-cover"
          loading="eager"
        >
        <figcaption class="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3 font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
          <span>Musiclist / Note {{ String(post.id).padStart(2, "0") }}</span>
          <span>{{ post.category }} / {{ published }}</span>
        </figcaption>
      </figure>

      <div class="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <aside class="self-start border-t border-white/15 pt-5 lg:sticky lg:top-[84px]">
          <dl class="m-0 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1">
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                Filed under
              </dt>
              <dd class="mt-1 text-sm text-paper">
                {{ post.category }}
              </dd>
            </div>
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                Published
              </dt>
              <dd class="mt-1 text-sm text-paper">
                {{ published }}
              </dd>
            </div>
            <div v-if="post.reflink">
              <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                Reference
              </dt>
              <dd class="mt-1">
                <a
                  :href="post.reflink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-start gap-1.5 break-all text-sm text-paper underline decoration-accent/60 underline-offset-4 transition-colors duration-150 hover:text-accent"
                >
                  {{ post.reflink.replace(/^https?:\/\//, "") }}
                  <Icon
                    name="lucide:arrow-up-right"
                    class="mt-1 size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </dd>
            </div>
          </dl>

          <NuxtLink
            to="/notes"
            class="mt-8 inline-flex h-11 items-center gap-2 border border-paper/25 px-4 font-mono text-[9px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            <Icon
              name="lucide:arrow-left"
              class="size-3.5"
              aria-hidden="true"
            />
            All notes
          </NuxtLink>
        </aside>

        <!-- eslint-disable-next-line vue/no-v-html -->
        <article
          class="note-body min-w-0 max-w-[76ch]"
          v-html="post.content"
        />
      </div>

      <section
        v-if="related.length"
        aria-labelledby="related-notes-title"
        class="mt-16 border-t border-white/15 pt-10 md:mt-20"
      >
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="related-notes-title"
              class="mt-0 font-display text-[2.4rem] uppercase leading-none text-paper md:text-[3rem]"
            >
              More from the room.
            </h2>
          </div>
          <NuxtLink
            to="/notes"
            class="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:text-accent"
          >
            All notes
            <Icon
              name="lucide:arrow-up-right"
              class="size-3"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>

        <div class="mt-6 border-t border-white/15">
          <NuxtLink
            v-for="note in related"
            :key="note.id"
            :to="notePath(note)"
            class="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-white/12 py-5 transition-colors duration-150 hover:bg-white/[0.03]"
          >
            <span class="flex min-w-0 items-baseline gap-4">
              <span class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                {{ noteDate(note.created_at) }}
              </span>
              <span class="font-display text-[1.45rem] uppercase leading-none text-paper transition-colors duration-150 group-hover:text-accent">
                {{ note.title }}
              </span>
            </span>
            <span class="font-mono text-[8px] uppercase tracking-[0.12em] text-smoke">
              {{ note.category }}
            </span>
          </NuxtLink>
        </div>
      </section>

      <div class="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
        <NuxtLink
          to="/beats"
          class="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/65 hover:text-accent"
        >
          Hear the crate &rarr;
        </NuxtLink>
        <NuxtLink
          to="/kits"
          class="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/65 hover:text-accent"
        >
          Browse the kit room &rarr;
        </NuxtLink>
      </div>
    </StoreContainer>

    <StoreContainer
      v-else
      class="py-24 text-center"
    >
      <p class="font-display text-4xl uppercase text-paper">
        Note not found.
      </p>
      <NuxtLink
        to="/notes"
        class="mt-6 inline-flex h-12 items-center border border-paper/30 px-5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper"
      >
        Back to the notes
      </NuxtLink>
    </StoreContainer>
  </div>
</template>

<style scoped>
/* scoped-exception: v-html note prose from the admin editor */
.note-body {
  color: rgb(243 234 216 / 0.74);
  font-size: 1.02rem;
  line-height: 1.8;
}

.note-body :deep(p) {
  margin: 0 0 1.35rem;
}

.note-body :deep(p:first-child) {
  color: rgb(243 234 216 / 0.9);
  font-size: 1.15rem;
  line-height: 1.7;
}

.note-body :deep(h1),
.note-body :deep(h2),
.note-body :deep(h3),
.note-body :deep(h4) {
  margin: 2.6rem 0 1rem;
  color: var(--color-paper);
  font-family: var(--font-display);
  font-weight: 400;
  line-height: 0.96;
  text-transform: uppercase;
}

.note-body :deep(h1) {
  font-size: 2.8rem;
}

.note-body :deep(h2) {
  font-size: 2.4rem;
}

.note-body :deep(h3) {
  font-size: 1.85rem;
}

.note-body :deep(h4) {
  font-size: 1.5rem;
}

.note-body :deep(strong) {
  color: var(--color-paper);
  font-weight: 600;
}

.note-body :deep(a) {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.note-body :deep(ul),
.note-body :deep(ol) {
  margin: 0 0 1.35rem;
  padding-left: 1.4rem;
}

.note-body :deep(ul) {
  list-style: square;
}

.note-body :deep(ol) {
  list-style: decimal;
}

.note-body :deep(li) {
  margin: 0.45rem 0;
  padding-left: 0.2rem;
}

.note-body :deep(blockquote) {
  margin: 2rem 0;
  border-left: 3px solid var(--color-accent);
  background: var(--color-ink-2);
  padding: 1.1rem 1.4rem;
  color: rgb(243 234 216 / 0.86);
  font-size: 1.08rem;
}

.note-body :deep(img) {
  height: auto;
  max-width: 100%;
  border: 1px solid rgb(255 255 255 / 0.15);
}

.note-body :deep(pre) {
  overflow-x: auto;
  margin: 0 0 1.35rem;
  border: 1px solid rgb(255 255 255 / 0.15);
  background: #0b0b0b;
  padding: 1rem;
  color: var(--color-paper);
  font-family: var(--font-mono);
  font-size: 0.82rem;
  line-height: 1.6;
}

.note-body :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.86em;
}

.note-body :deep(hr) {
  margin: 2.5rem 0;
  border: 0;
  border-top: 1px solid rgb(255 255 255 / 0.15);
}
</style>
