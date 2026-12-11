<script setup lang="ts">
import type { Drumkit, Paginated } from "#shared/types";

definePageMeta({
  name: "kitDetail",
  layout: "default",
  validate: route => /^[a-z0-9-]+$/i.test(String(route.params.id)),
});

const route = useRoute();
const slug = computed(() => String(route.params.id));
const player = usePlayerStore();
const cart = useCartStore();
const mounted = useMounted();
const toast = useToast();

const { data: kit, error } = await useFetch<Drumkit>(
  () => `/api/drumkits/${encodeURIComponent(slug.value)}`,
  { key: "kit-detail", watch: [slug] },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage ?? "Drumkit not found",
  });
}

const { data: kitPage } = await useFetch<Paginated<Drumkit>>("/api/drumkits", {
  key: "kit-related",
  query: { page: 1 },
});

const catalogNo = computed(() =>
  kit.value ? `KIT-${String(kit.value.id).padStart(2, "0")}` : "KIT",
);

const related = computed(() =>
  (kitPage.value?.data ?? [])
    .filter(item => String(item.id) !== slug.value && item.handle !== slug.value)
    .slice(0, 3),
);

const isCurrent = computed(() =>
  kit.value ? player.song?.sample === kit.value.sample : false,
);
const isPlayingCurrent = computed(() => isCurrent.value && player.isPlaying);

const inCrate = computed(() =>
  kit.value ? cart.kits.some(item => item.id === kit.value?.id) : false,
);

const description = computed(() =>
  kit.value ? kit.value.about.replace(/\s+/g, " ").slice(0, 160) : "",
);

const pageTitle = computed(() =>
  kit.value ? `${kit.value.title} — ${kit.value.type} Drumkit - Musiclist` : "Drumkit - Musiclist",
);

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogImage: () => kit.value?.image,
});

function togglePreview() {
  if (!kit.value) return;

  if (isCurrent.value) {
    player.toggle();
    return;
  }

  player.play({
    title: `${kit.value.type} — ${kit.value.title}`,
    cover: kit.value.image,
    sample: kit.value.sample,
  });
}

async function addKit() {
  if (!kit.value) return;

  try {
    if (!(await cart.addKit(kit.value))) {
      toast.info(`${kit.value.title} is already in your crate.`);
      return;
    }

    toast.success(
      kit.value.isFree
        ? `${kit.value.title} is in your crate. Finish the free claim at checkout.`
        : `${kit.value.title} added to your crate.`,
    );
  }
  catch (error) {
    toast.error(apiErrorMessage(error, "Could not add that kit to your crate."));
  }
}

function viewKit(item: Drumkit) {
  navigateTo(`/kits/${item.handle ?? item.id}`);
}
</script>

<template>
  <div class="min-h-screen bg-ink pb-16 pt-[60px] text-paper">
    <StoreContainer
      v-if="kit"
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
          to="/kits"
          class="transition-colors duration-150 hover:text-paper"
        >Drumkits</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">{{ catalogNo }}</span>
      </nav>

      <div class="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div class="w-full max-w-[520px] self-start lg:sticky lg:top-[84px]">
          <div class="group relative border border-white/15 bg-ink-2">
            <div class="relative aspect-[4/5] overflow-hidden">
              <img
                :src="kit.image"
                :alt="`${kit.title} drumkit cover`"
                class="h-full w-full object-cover"
                loading="eager"
              >
              <span
                class="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.22)_0%,transparent_45%,rgba(17,17,17,0.55)_100%)]"
                aria-hidden="true"
              />

              <span class="absolute left-4 top-4 bg-paper px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ink">
                {{ catalogNo }}
              </span>

              <button
                type="button"
                class="absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center border border-ink bg-accent text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-paper md:h-16 md:w-16"
                :class="isPlayingCurrent ? 'bg-paper' : ''"
                :aria-label="isCurrent ? (player.isPlaying ? `Pause ${kit.title}` : `Resume ${kit.title}`) : `Preview ${kit.title}`"
                @click="togglePreview"
              >
                <Icon
                  :name="isPlayingCurrent ? 'lucide:pause' : 'lucide:play'"
                  class="ml-0.5 size-6 md:size-7"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div class="border-t-2 border-ink bg-paper px-4 py-4 text-ink md:px-5">
              <div class="flex items-baseline justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/65">
                <span>{{ catalogNo }} / {{ kit.type }} kit</span>
                <span>{{ isCurrent ? "In the player" : "Sample pack" }}</span>
              </div>
              <p class="mt-2 font-display text-[2rem] uppercase leading-[0.92] tracking-[0.01em] md:text-[2.4rem]">
                {{ kit.title }}
              </p>
              <div class="mt-3 flex items-center justify-between gap-3 border-t border-ink/20 pt-3">
                <span class="font-mono text-[9px] uppercase tracking-[0.1em] text-ink/70">
                  {{ kit.isFree ? "Free download" : "Paid pack" }}
                </span>
                <span class="bg-accent px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-ink">
                  {{ kit.dprice }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="border border-white/20 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-paper/70">
              {{ kit.type }}
            </span>
            <span
              class="border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em]"
              :class="kit.isFree ? 'border-paper/30 text-paper/80' : 'border-accent/60 text-accent'"
            >
              {{ kit.isFree ? "Free pack" : "Paid pack" }}
            </span>
          </div>

          <h1 class="mt-4 font-display text-[clamp(3rem,7vw,5.6rem)] uppercase leading-[0.88] text-paper">
            {{ kit.title }}
          </h1>

          <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/15 py-3 font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">
            <span>{{ kit.type }}</span>
            <span
              aria-hidden="true"
              class="text-smoke"
            >/</span>
            <span>{{ catalogNo }}</span>
            <span
              aria-hidden="true"
              class="text-smoke"
            >/</span>
            <span>{{ kit.isFree ? "Free download" : "One pack / One price" }}</span>
          </div>

          <p class="mt-6 max-w-[58ch] text-[0.98rem] leading-relaxed text-paper/70">
            {{ kit.about }}
          </p>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="flex h-12 items-center gap-2.5 border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
              @click="togglePreview"
            >
              <Icon
                :name="isPlayingCurrent ? 'lucide:pause' : 'lucide:play'"
                class="size-4"
                aria-hidden="true"
              />
              {{ isPlayingCurrent ? "Pause preview" : "Preview the kit" }}
            </button>

            <button
              type="button"
              class="flex h-12 items-center gap-2.5 bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-paper"
              :disabled="mounted && cart.pending"
              @click="addKit"
            >
              <Icon
                :name="inCrate ? 'lucide:check' : 'lucide:plus'"
                class="size-4"
                aria-hidden="true"
              />
              {{ inCrate ? "In your crate" : kit.isFree ? "Claim free kit" : `Add to crate — ${kit.dprice}` }}
            </button>
          </div>

          <p class="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-smoke">
            {{ kit.isFree
              ? "The sample plays in the docked player. Add the kit to claim it as a free order."
              : "The sample plays in the docked player. The full pack is added to your crate." }}
          </p>

          <section
            aria-labelledby="kit-details"
            class="mt-10 border-t border-white/15 pt-6"
          >
            <h2
              id="kit-details"
              class="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-smoke"
            >
              Pack details
            </h2>
            <dl class="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <div>
                <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                  Style
                </dt>
                <dd class="mt-1 text-sm text-paper">
                  {{ kit.type }}
                </dd>
              </div>
              <div>
                <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                  Catalog
                </dt>
                <dd class="mt-1 text-sm text-paper">
                  {{ catalogNo }}
                </dd>
              </div>
              <div>
                <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                  Price
                </dt>
                <dd class="mt-1 text-sm text-paper">
                  {{ kit.dprice }}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="kit-process"
            class="mt-8 border-t border-white/15 pt-6"
          >
            <h2
              id="kit-process"
              class="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-smoke"
            >
              How it moves
            </h2>
            <ol class="m-0 mt-4 list-none space-y-3 p-0">
              <li class="flex gap-4 border-b border-white/10 pb-3">
                <span class="font-mono text-[10px] font-semibold tracking-[0.1em] text-accent">01</span>
                <p class="m-0 text-sm leading-relaxed text-paper/65">
                  Preview the sample in the docked player before anything leaves the room.
                </p>
              </li>
              <li class="flex gap-4 border-b border-white/10 pb-3">
                <span class="font-mono text-[10px] font-semibold tracking-[0.1em] text-accent">02</span>
                <p class="m-0 text-sm leading-relaxed text-paper/65">
                  <template v-if="kit.isFree">
                    Claim the free pack through the same crate and checkout as any other order.
                  </template>
                  <template v-else>
                    Add the pack to the same crate that holds your beat licenses.
                  </template>
                </p>
              </li>
              <li class="flex gap-4">
                <span class="font-mono text-[10px] font-semibold tracking-[0.1em] text-accent">03</span>
                <p class="m-0 text-sm leading-relaxed text-paper/65">
                  Nothing is charged from the preview. Your downloads unlock once the order is confirmed.
                </p>
              </li>
            </ol>
          </section>
        </div>
      </div>

      <section
        v-if="related.length"
        aria-labelledby="related-kits-title"
        class="mt-16 border-t border-white/15 pt-10 md:mt-20"
      >
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="related-kits-title"
              class="mt-0 font-display text-[2.4rem] uppercase leading-none text-paper md:text-[3rem]"
            >
              More pockets.
            </h2>
          </div>
          <NuxtLink
            to="/kits"
            class="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:text-accent"
          >
            All drumkits
            <Icon
              name="lucide:arrow-up-right"
              class="size-3"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
          <KitCard
            v-for="item in related"
            :key="item.id"
            :kit="item"
            @view="viewKit"
          />
        </div>
      </section>
    </StoreContainer>

    <StoreContainer
      v-else
      class="py-24 text-center"
    >
      <p class="font-display text-4xl uppercase text-paper">
        Kit not found.
      </p>
      <NuxtLink
        to="/kits"
        class="mt-6 inline-flex h-12 items-center border border-paper/30 px-5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper"
      >
        Back to the kit room
      </NuxtLink>
    </StoreContainer>
  </div>
</template>
