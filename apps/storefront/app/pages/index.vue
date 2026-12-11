<script setup lang="ts">
import type { Beat, Blog, Drumkit } from "#shared/types";

definePageMeta({
  name: "index",
  layout: "default",
});

useSeo(
  "Beats & Drumkits",
  "Original beats and drumkits from one independent producer. Preview every session, see the license at the price, and take it to the booth.",
);

interface HomeData {
  beats: Beat[];
  drumkits: Drumkit[];
  blogs: Blog[];
}

const cart = useCartStore();
const player = usePlayerStore();
const catalog = useCatalog();
const toast = useToast();

const { data, pending } = await useFetch<HomeData>("/api/home", {
  key: "home",
});

const beats = computed(() => data.value?.beats ?? []);
const drumkits = computed(() => (data.value?.drumkits ?? []).slice(0, 4));
const blogs = computed(() => data.value?.blogs ?? []);
const featured = computed(() => beats.value[0] ?? null);
const note = computed(() => blogs.value[0] ?? null);
const basicPrice = computed(() => catalog.basicPrice?.amount ?? null);

const featuredCurrent = computed(() =>
  featured.value ? player.song?.sample === featured.value.sample : false,
);
const featuredPlaying = computed(() => featuredCurrent.value && player.isPlaying);
const featuredAction = computed(() => {
  if (!featuredCurrent.value) return "Play the latest";
  return player.isPlaying ? "Pause the latest" : "Resume the latest";
});

const noteExcerpt = computed(() => {
  if (!note.value) return "";
  const text = note.value.content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 280 ? `${text.slice(0, 280).trimEnd()}…` : text;
});

const noteDate = computed(() => {
  if (!note.value) return "";
  const date = new Date(note.value.created_at);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
});

const notePath = computed(() =>
  note.value ? `/notes/${note.value.id}` : "/notes",
);

const newsletterMail = ref("");
const newsletterPending = ref(false);
const contact = reactive({
  name: "",
  email: "",
  subject: "",
  message: "",
});
const contactPending = ref(false);

function toggleFeatured() {
  if (!featured.value) return;

  if (featuredCurrent.value) {
    player.toggle();
    return;
  }

  player.play({
    title: featured.value.title,
    cover: featured.value.cover,
    sample: featured.value.sample,
  });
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

function viewKit(kit: Drumkit) {
  navigateTo(`/kits/${kit.handle ?? kit.id}`);
}

function beatBasicPrice(track: Beat): string | null {
  const amount = track.licenses?.BSC?.amount;
  if (typeof amount === "number") return String(amount);
  return catalog.basicPrice?.amount ?? null;
}

async function subscribe() {
  if (!newsletterMail.value) {
    toast.error("Enter a valid email.");
    return;
  }

  newsletterPending.value = true;

  try {
    const message = await subscribeNewsletter(newsletterMail.value);
    toast.success(message);
    newsletterMail.value = "";
  }
  catch {
    toast.error("That did not go through. Try again.");
  }
  finally {
    newsletterPending.value = false;
  }
}

async function sendMsg() {
  if (!contact.name || !contact.email || !contact.subject || !contact.message) {
    toast.error("Fill in every field.");
    return;
  }

  contactPending.value = true;

  try {
    const message = await sendContact({ ...contact });
    toast.success(message);
    contact.name = "";
    contact.email = "";
    contact.subject = "";
    contact.message = "";
  }
  catch {
    toast.error("The brief did not send. Try again.");
  }
  finally {
    contactPending.value = false;
  }
}
</script>

<template>
  <div class="bg-ink text-paper">
    <section
      id="hero"
      class="relative overflow-hidden border-b border-white/15 pt-[60px]"
    >
      <StoreContainer class="grid gap-12 py-10 md:grid-cols-[1.08fr_0.92fr] md:items-center md:py-14 lg:gap-16 lg:py-16">
        <div>
          <h1 class="reveal reveal-1 mt-0 font-display text-[clamp(3.15rem,7.6vw,6.6rem)] uppercase leading-[0.86] tracking-[0.005em] text-paper">
            Hear it.<br>
            <span class="text-accent">Cut it.</span><br>
            Release it.
          </h1>

          <p class="reveal reveal-2 mt-6 max-w-[48ch] text-[1rem] leading-relaxed text-paper/70 md:text-[1.1rem]">
            Original beats and drumkits from one producer. Preview every session, see the license next to the price, and take the record straight to the booth.
          </p>

          <div class="reveal reveal-3 mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="flex h-12 items-center gap-2.5 bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-paper"
              @click="toggleFeatured"
            >
              <Icon
                :name="featuredPlaying ? 'lucide:pause' : 'lucide:play'"
                class="size-4"
                aria-hidden="true"
              />
              {{ featuredAction }}
            </button>

            <a
              href="#beats"
              class="flex h-12 items-center gap-2.5 border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
            >
              Shop the crate
              <Icon
                name="lucide:arrow-down"
                class="size-4"
                aria-hidden="true"
              />
            </a>
          </div>

          <dl class="reveal reveal-4 mt-10 grid max-w-[430px] grid-cols-3 gap-4 border-t border-white/15 pt-5">
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.16em] text-smoke">
                In the crate
              </dt>
              <dd class="mt-1 font-display text-3xl leading-none text-paper">
                {{ String(beats.length).padStart(2, "0") }}
              </dd>
            </div>
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.16em] text-smoke">
                Kits
              </dt>
              <dd class="mt-1 font-display text-3xl leading-none text-paper">
                {{ String(drumkits.length).padStart(2, "0") }}
              </dd>
            </div>
            <div>
              <dt class="font-mono text-[8px] uppercase tracking-[0.16em] text-smoke">
                Basic license
              </dt>
              <dd class="mt-1 font-display text-3xl leading-none text-paper">
                {{ basicPrice ? `$${basicPrice}` : "—" }}
              </dd>
            </div>
          </dl>
        </div>

        <div
          v-if="featured"
          class="reveal reveal-3 w-full max-w-[340px] justify-self-center md:max-w-[400px] md:justify-self-end"
        >
          <BeatSleeve
            :beat="featured"
            :price="beatBasicPrice(featured)"
            eager
          />
        </div>
        <div
          v-else
          class="hidden aspect-[4/5] w-full max-w-[400px] animate-pulse border border-white/10 bg-white/[0.04] md:block md:justify-self-end"
          aria-hidden="true"
        />
      </StoreContainer>

      <div class="border-t border-white/10">
        <StoreContainer class="flex flex-wrap items-center justify-between gap-3 py-3 font-mono text-[8px] uppercase tracking-[0.16em] text-smoke">
          <span>Press play. The player stays with you.</span>
          <span class="hidden sm:block">One producer / Direct / No middleman</span>
          <a
            href="#beats"
            class="text-paper/60 transition-colors duration-150 hover:text-accent"
          >
            01 — The crate &darr;
          </a>
        </StoreContainer>
      </div>
    </section>

    <section
      id="beats"
      aria-labelledby="crate-title"
      class="border-b border-white/15"
    >
      <StoreContainer class="py-14 md:py-20">
        <div class="flex flex-col gap-6 border-b border-white/15 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="crate-title"
              class="mt-0 font-display text-[clamp(2.4rem,5.2vw,4.2rem)] uppercase leading-[0.9] text-paper"
            >
              Eight beats. No filler.
            </h2>
          </div>

          <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-8">
            <p class="m-0 max-w-[32ch] text-sm leading-relaxed text-paper/60">
              Press play on any row. Add a Basic license without leaving the crate.
            </p>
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
        </div>

        <div
          v-if="pending && !beats.length"
          class="py-16 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-smoke"
        >
          Loading the crate…
        </div>

        <div
          v-else
          class="mt-2"
        >
          <div class="hidden border-b border-white/10 pb-2 font-mono text-[8px] uppercase tracking-[0.18em] text-smoke md:grid md:grid-cols-[44px_52px_minmax(0,1fr)_150px_180px] md:gap-4 xl:grid-cols-[44px_52px_minmax(0,1fr)_150px_180px_180px]">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span>Title / Catalog</span>
            <span>BPM / Key</span>
            <span class="hidden xl:block">Tags</span>
            <span class="text-right">License</span>
          </div>

          <CrateRow
            v-for="(track, index) in beats"
            :key="track.id"
            :beat="track"
            :index="index + 1"
            :price="beatBasicPrice(track)"
            @add="addBeat"
          />
        </div>

        <div class="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <NuxtLink
            to="/beats"
            class="inline-flex h-12 items-center justify-between gap-6 border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            Browse the full catalog
            <Icon
              name="lucide:arrow-right"
              class="size-4"
              aria-hidden="true"
            />
          </NuxtLink>
          <p class="m-0 font-mono text-[9px] uppercase tracking-[0.1em] text-smoke">
            Basic licenses {{ basicPrice ? `from $${basicPrice}` : "available at checkout" }}
          </p>
        </div>
      </StoreContainer>
    </section>

    <section
      id="drumkits"
      aria-labelledby="kits-title"
      class="border-b border-white/15"
    >
      <StoreContainer class="py-14 md:py-20">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="kits-title"
              class="mt-0 font-display text-[clamp(2.4rem,5.2vw,4.2rem)] uppercase leading-[0.9] text-paper"
            >
              Kits for the next take.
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

        <div class="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <KitCard
            v-for="kit in drumkits"
            :key="kit.id"
            :kit="kit"
            @view="viewKit"
          />
        </div>

        <p class="mt-5 font-mono text-[9px] uppercase tracking-[0.1em] text-smoke">
          Preview each kit in the same player. Paid and free packs marked clearly.
        </p>
      </StoreContainer>
    </section>

    <section
      id="front-blogs"
      aria-labelledby="notes-title"
      class="border-b border-white/15"
    >
      <StoreContainer class="py-14 md:py-20">
        <div class="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
          <div
            v-if="note"
            class="relative"
          >
            <div class="relative overflow-hidden border border-white/15">
              <img
                :src="note.image"
                :alt="`${note.title} artwork`"
                class="aspect-[16/11] w-full object-cover"
                loading="lazy"
              >
              <span class="absolute left-4 top-4 bg-paper px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-ink">
                Note / {{ note.category }}
              </span>
              <span class="absolute bottom-4 right-4 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/80">
                {{ noteDate }}
              </span>
            </div>
          </div>

          <div>
            <h2
              id="notes-title"
              class="mt-0 font-display text-[clamp(2.4rem,5.2vw,4.2rem)] uppercase leading-[0.9] text-paper"
            >
              From the booth, on paper.
            </h2>

            <template v-if="note">
              <div class="mt-7 border-t border-white/15 pt-6">
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  <span>{{ note.category }}</span>
                  <span aria-hidden="true">/</span>
                  <span>{{ noteDate }}</span>
                </div>
                <h3 class="mt-2 text-[1.45rem] font-semibold leading-tight text-paper md:text-[1.7rem]">
                  {{ note.title }}
                </h3>
                <p class="mt-3 max-w-[58ch] text-sm leading-relaxed text-paper/65">
                  {{ noteExcerpt }}
                </p>
                <NuxtLink
                  :to="notePath"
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
            </template>
          </div>
        </div>
      </StoreContainer>
    </section>

    <section
      id="contact"
      aria-labelledby="close-title"
      class="on-paper bg-paper text-ink"
    >
      <StoreContainer class="py-14 md:py-20">
        <div class="flex flex-col gap-5 border-b border-ink/20 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="close-title"
              class="mt-0 max-w-[13ch] font-display text-[clamp(2.5rem,5.6vw,4.8rem)] uppercase leading-[0.88] text-ink"
            >
              Get on the list. Or send a brief.
            </h2>
          </div>
          <p class="m-0 max-w-[38ch] text-sm leading-relaxed text-ink/65">
            New drops when they land, and a direct line when you need a license cleared or a custom session.
          </p>
        </div>

        <div class="mt-10 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div class="flex flex-col border border-ink/20 bg-[#eadfc7] p-5 md:p-6">
            <h3 class="mt-0 font-display text-[2rem] uppercase leading-none text-ink">
              New drops, no noise.
            </h3>
            <p class="mt-3 max-w-[34ch] text-sm leading-relaxed text-ink/65">
              Beats, kits, and studio notes. Sent when there is something worth hearing.
            </p>

            <div class="mt-6 border-t border-ink/25">
              <p class="mt-3 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/55">
                Inside the list
              </p>
              <ul class="m-0 mt-2 list-none space-y-0 p-0">
                <li
                  v-for="item in ['New beats, first listen', 'Drumkits when they land', 'Studio notes, no schedule']"
                  :key="item"
                  class="flex items-center gap-2.5 border-b border-ink/15 py-2.5 text-[0.8rem] leading-snug text-ink/70"
                >
                  <span
                    class="h-1.5 w-1.5 shrink-0 bg-accent"
                    aria-hidden="true"
                  />
                  {{ item }}
                </li>
              </ul>
            </div>

            <div class="mt-auto pt-7">
              <form
                class="flex flex-col gap-2 sm:flex-row"
                @submit.prevent="subscribe"
              >
                <label
                  for="newsletter-email"
                  class="sr-only"
                >Email address</label>
                <input
                  id="newsletter-email"
                  v-model="newsletterMail"
                  type="email"
                  name="email"
                  autocomplete="email"
                  required
                  placeholder="you@studio.com"
                  class="h-12 min-w-0 flex-1 border border-ink/45 bg-paper px-3 text-sm text-ink placeholder:text-ink/60 focus-visible:outline-ink"
                >
                <button
                  type="submit"
                  class="h-12 shrink-0 bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-60"
                  :disabled="newsletterPending"
                >
                  {{ newsletterPending ? "Joining…" : "Join the list" }}
                </button>
              </form>

              <p class="mt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/60">
                No resale. Unsubscribe any time.
              </p>
            </div>
          </div>

          <div>
            <div class="flex items-center gap-2.5">
              <span
                class="h-2.5 w-2.5 bg-ink"
                aria-hidden="true"
              />
              <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/65">
                Direct line
              </p>
            </div>

            <h3 class="mt-4 font-display text-[2rem] uppercase leading-none text-ink">
              Send a brief.
            </h3>

            <form
              class="mt-6 grid gap-5 sm:grid-cols-2"
              @submit.prevent="sendMsg"
            >
              <div>
                <label
                  for="contact-name"
                  class="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/65"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  v-model="contact.name"
                  name="name"
                  autocomplete="given-name"
                  required
                  class="h-11 w-full border-0 border-b border-ink/45 bg-transparent px-0 text-base text-ink placeholder:text-ink/60 focus-visible:outline-ink"
                >
              </div>

              <div>
                <label
                  for="contact-email"
                  class="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/65"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  v-model="contact.email"
                  type="email"
                  name="email"
                  autocomplete="email"
                  required
                  class="h-11 w-full border-0 border-b border-ink/45 bg-transparent px-0 text-base text-ink placeholder:text-ink/60 focus-visible:outline-ink"
                >
              </div>

              <div class="sm:col-span-2">
                <label
                  for="contact-subject"
                  class="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/65"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  v-model="contact.subject"
                  name="subject"
                  required
                  class="h-11 w-full border-0 border-b border-ink/45 bg-transparent px-0 text-base text-ink placeholder:text-ink/60 focus-visible:outline-ink"
                >
              </div>

              <div class="sm:col-span-2">
                <label
                  for="contact-message"
                  class="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/65"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  v-model="contact.message"
                  name="message"
                  rows="4"
                  required
                  class="w-full resize-y border-0 border-b border-ink/45 bg-transparent px-0 py-2 text-base text-ink placeholder:text-ink/60 focus-visible:outline-ink"
                />
              </div>

              <div class="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p class="m-0 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/60">
                  Goes straight to the producer.
                </p>
                <button
                  type="submit"
                  class="inline-flex h-12 items-center justify-center gap-2 bg-ink px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:bg-accent hover:text-ink disabled:cursor-wait disabled:opacity-60"
                  :disabled="contactPending"
                >
                  {{ contactPending ? "Sending…" : "Send the brief" }}
                  <Icon
                    name="lucide:arrow-up-right"
                    class="size-4"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </form>
          </div>
        </div>
      </StoreContainer>
    </section>
  </div>
</template>

<style scoped>
/* scoped-exception: one staggered entrance for the hero thesis */
.reveal {
  animation: rise 560ms var(--ease-out-strong) both;
}

.reveal-1 {
  animation-delay: 60ms;
}

.reveal-2 {
  animation-delay: 120ms;
}

.reveal-3 {
  animation-delay: 180ms;
}

.reveal-4 {
  animation-delay: 240ms;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
