<script setup lang="ts">
import type { Beat, LicenseCode, Paginated } from "#shared/types";

definePageMeta({
  name: "beatDetail",
  layout: "default",
  validate: route => /^[a-z0-9-]+$/i.test(String(route.params.id)),
});

const route = useRoute();
const slug = computed(() => String(route.params.id));
const player = usePlayerStore();
const cart = useCartStore();
const catalog = useCatalog();
const toast = useToast();

const { data: beat, error } = await useFetch<Beat>(
  () => `/api/beats/${encodeURIComponent(slug.value)}`,
  { key: "beat-detail", watch: [slug] },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage ?? "Beat not found",
  });
}

const { data: catalogPage } = await useFetch<Paginated<Beat>>("/api/beats", {
  key: "beat-related",
  query: { page: 1 },
});

const licenses = computed(() => [
  { code: "BSC" as const, name: "Basic", amount: beat.value?.licenses?.BSC?.amount ?? catalog.priceFor("BSC")?.amount ?? null },
  { code: "PRE" as const, name: "Premium", amount: beat.value?.licenses?.PRE?.amount ?? catalog.priceFor("PRE")?.amount ?? null },
  { code: "UNL" as const, name: "Unlimited", amount: beat.value?.licenses?.UNL?.amount ?? catalog.priceFor("UNL")?.amount ?? null },
]);

const chosen = ref<LicenseCode>("BSC");
watch(beat, (value) => {
  if (value) chosen.value = value.Purchase;
}, { immediate: true });

const selected = computed(() =>
  licenses.value.find(license => license.code === chosen.value) ?? licenses.value[0],
);

const tags = computed(() =>
  (beat.value?.tags ?? "")
    .split(",")
    .map(tag => tag.trim())
    .filter(tag => Boolean(tag) && !/^\d+\s*bpm$/i.test(tag)),
);

const catalogNo = computed(() =>
  beat.value ? `ML-${String(beat.value.id).padStart(3, "0")}` : "ML",
);

const basicPrice = computed(() => {
  const amount = beat.value?.licenses?.BSC?.amount;
  if (typeof amount === "number") return String(amount);
  return catalog.priceFor("BSC")?.amount ?? null;
});

const isCurrent = computed(() =>
  beat.value ? player.song?.sample === beat.value.sample : false,
);
const isPlayingCurrent = computed(() => isCurrent.value && player.isPlaying);

const inCrate = computed(() =>
  beat.value ? cart.beats.some(item => item.id === beat.value?.id) : false,
);

const addLabel = computed(() => {
  if (!selected.value) return "Add license";
  const action = inCrate.value ? "Update crate" : "Add to crate";
  const price = selected.value.amount ? ` — $${selected.value.amount}` : "";
  return `${action} · ${selected.value.name}${price}`;
});

const related = computed(() =>
  (catalogPage.value?.data ?? [])
    .filter(track => String(track.id) !== slug.value && track.handle !== slug.value)
    .slice(0, 3),
);

const description = computed(() => {
  if (!beat.value) return "";
  const availability = beat.value.isPaid
    ? "Preview and choose a Basic, Premium, or Unlimited license."
    : "A free sampler from the Musiclist crate.";
  return `${beat.value.bpmkey}. ${tags.value.join(" / ")}. ${availability}`;
});

const pageTitle = computed(() => {
  if (!beat.value) return "Beat - Musiclist";
  return beat.value.isPaid
    ? `${beat.value.title} — Beat License - Musiclist`
    : `${beat.value.title} — Free Sampler - Musiclist`;
});

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogImage: () => beat.value?.cover,
});

function togglePreview() {
  if (!beat.value) return;

  if (isCurrent.value) {
    player.toggle();
    return;
  }

  player.play({
    title: beat.value.title,
    cover: beat.value.cover,
    sample: beat.value.sample,
  });
}

async function addToCrate() {
  if (!beat.value || !beat.value.isPaid) return;

  const existed = inCrate.value;

  try {
    const added = await cart.addBeat(beat.value, chosen.value);
    const label = selected.value?.name ?? "Basic";

    if (existed) {
      toast.success(`${beat.value.title} — ${label} updated in your crate.`);
    }
    else if (added) {
      toast.success(`${beat.value.title} added with the ${label} license.`);
    }
    else {
      toast.info(`${beat.value.title} is already in your crate.`);
    }
  }
  catch (error) {
    toast.error(apiErrorMessage(error, "Could not update your crate."));
  }
}

async function addRelated(track: Beat) {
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

function relatedBasicPrice(track: Beat): string | null {
  const amount = track.licenses?.BSC?.amount;
  if (typeof amount === "number") return String(amount);
  return basicPrice.value;
}
</script>

<template>
  <div class="min-h-screen bg-ink pb-16 pt-[60px] text-paper">
    <StoreContainer
      v-if="beat"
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
          to="/beats"
          class="transition-colors duration-150 hover:text-paper"
        >Beats</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">{{ catalogNo }}</span>
      </nav>

      <div class="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div class="w-full max-w-[520px] self-start lg:sticky lg:top-[84px]">
          <BeatSleeve
            :beat="beat"
            :price="beat.isPaid ? basicPrice : null"
            :link-to-detail="false"
            eager
          />
        </div>

        <div class="min-w-0">
          <div class="flex flex-wrap gap-2">
            <span
              v-for="tag in tags"
              :key="tag"
              class="border border-white/20 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-paper/70"
            >
              {{ tag }}
            </span>
          </div>

          <h1 class="mt-4 font-display text-[clamp(3rem,7vw,5.6rem)] uppercase leading-[0.88] text-paper">
            {{ beat.title }}
          </h1>

          <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/15 py-3 font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">
            <span>{{ beat.bpmkey }}</span>
            <span
              aria-hidden="true"
              class="text-smoke"
            >/</span>
            <span>{{ catalogNo }}</span>
            <span
              aria-hidden="true"
              class="text-smoke"
            >/</span>
            <span>{{ beat.isPaid ? "One beat / Three licenses" : "One beat / Free sampler" }}</span>
          </div>

          <p class="mt-6 max-w-[58ch] text-[0.98rem] leading-relaxed text-paper/70">
            <template v-if="beat.isPaid">
              Preview the beat in the docked player. Choose the license that fits the release; the selected terms and price carry through to your crate.
            </template>
            <template v-else>
              This one is a free sampler from the crate. Preview it in the docked player; the paid beats in the catalog carry the full license options.
            </template>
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
              {{ isPlayingCurrent ? "Pause preview" : "Preview the beat" }}
            </button>
            <span class="font-mono text-[9px] uppercase tracking-[0.1em] text-smoke">
              {{ isCurrent ? "Loaded in the player" : "Plays in the docked player" }}
            </span>
          </div>

          <fieldset
            v-if="beat.isPaid"
            class="mt-10 border-0 p-0"
          >
            <legend class="font-display text-[1.8rem] uppercase leading-none text-paper">
              Choose a license
            </legend>
            <p class="mt-2 max-w-[52ch] text-sm leading-relaxed text-paper/60">
              Catalog price. Full license terms are attached at checkout and available on the terms page.
            </p>

            <div class="mt-5 grid gap-2">
              <label
                v-for="license in licenses"
                :key="license.code"
                class="relative flex cursor-pointer items-center justify-between gap-4 border p-4 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
                :class="chosen === license.code
                  ? 'border-accent bg-white/[0.045]'
                  : 'border-white/15 hover:border-white/35'"
              >
                <input
                  v-model="chosen"
                  type="radio"
                  name="beat-license"
                  :value="license.code"
                  class="sr-only"
                >
                <span class="min-w-0">
                  <span class="block font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                    {{ license.code }}
                  </span>
                  <span class="mt-0.5 block text-base font-semibold text-paper">
                    {{ license.name }} license
                  </span>
                </span>
                <span class="shrink-0 text-right">
                  <span class="block font-display text-[1.7rem] leading-none text-paper">
                    {{ license.amount ? `$${license.amount}` : "—" }}
                  </span>
                  <span
                    class="mt-1 block font-mono text-[8px] uppercase tracking-[0.12em]"
                    :class="chosen === license.code ? 'text-accent' : 'text-smoke'"
                  >
                    {{ chosen === license.code ? "Selected" : "Select" }}
                  </span>
                </span>
              </label>
            </div>

            <button
              type="button"
              class="mt-4 flex h-12 w-full items-center justify-center gap-2 bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-paper"
              @click="addToCrate"
            >
              <Icon
                :name="inCrate ? 'lucide:refresh-cw' : 'lucide:plus'"
                class="size-4"
                aria-hidden="true"
              />
              {{ addLabel }}
            </button>

            <p class="mt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-smoke">
              Need to compare rights?
              <NuxtLink
                to="/terms-and-conditions"
                class="text-paper underline decoration-accent/60 underline-offset-4 transition-colors duration-150 hover:text-accent"
              >
                Read the license terms
              </NuxtLink>
            </p>
          </fieldset>

          <div
            v-else
            class="mt-10 border border-white/15 bg-ink-2 p-5"
          >
            <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">
              Free sampler
            </p>
            <p class="mt-3 max-w-[46ch] text-sm leading-relaxed text-paper/70">
              This entry is a free sampler, so there is no license to add to the crate. The paid beats in the catalog carry the full license options.
            </p>
            <NuxtLink
              to="/beats"
              class="mt-5 inline-flex h-12 items-center gap-2 border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
            >
              Browse the paid crate
              <Icon
                name="lucide:arrow-right"
                class="size-4"
                aria-hidden="true"
              />
            </NuxtLink>
          </div>

          <section
            aria-labelledby="beat-details"
            class="mt-10 border-t border-white/15 pt-6"
          >
            <h2
              id="beat-details"
              class="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-smoke"
            >
              Beat details
            </h2>
            <dl class="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <div>
                <dt class="font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                  Tempo / Key
                </dt>
                <dd class="mt-1 text-sm text-paper">
                  {{ beat.bpmkey }}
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
                  {{ beat.isPaid ? "License from" : "Price" }}
                </dt>
                <dd class="mt-1 text-sm text-paper">
                  {{ beat.isPaid && basicPrice ? `$${basicPrice}` : "Free" }}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section
        v-if="related.length"
        aria-labelledby="related-title"
        class="mt-16 border-t border-white/15 pt-10 md:mt-20"
      >
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="related-title"
              class="mt-0 font-display text-[2.4rem] uppercase leading-none text-paper md:text-[3rem]"
            >
              More from the crate.
            </h2>
          </div>
          <NuxtLink
            to="/beats"
            class="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:text-accent"
          >
            All beats
            <Icon
              name="lucide:arrow-up-right"
              class="size-3"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>

        <div class="mt-4">
          <CrateRow
            v-for="(track, index) in related"
            :key="track.id"
            :beat="track"
            :index="index + 1"
            :price="relatedBasicPrice(track)"
            @add="addRelated"
          />
        </div>
      </section>
    </StoreContainer>

    <StoreContainer
      v-else
      class="py-24 text-center"
    >
      <p class="font-display text-4xl uppercase text-paper">
        Beat not found.
      </p>
      <NuxtLink
        to="/beats"
        class="mt-6 inline-flex h-12 items-center border border-paper/30 px-5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper"
      >
        Back to the crate
      </NuxtLink>
    </StoreContainer>
  </div>
</template>
