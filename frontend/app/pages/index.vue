<script setup lang="ts">
import type { Beat, Blog, Drumkit, GalleryImage } from "#shared/types";

definePageMeta({
  name: "index",
  layout: "default",
});

useSeo("Home");

interface HomeData {
  beats: Beat[];
  drumkits: Drumkit[];
  blogs: Blog[];
  gallery: GalleryImage[];
}

const cart = useCartStore();
const player = usePlayerStore();
const catalog = useCatalog();
const toast = useToast();

const { data, pending } = await useFetch<HomeData>("/api/home", {
  key: "home",
});

const beats = computed(() => data.value?.beats ?? []);
const drumkits = computed(() => data.value?.drumkits ?? []);
const blogs = computed(() => data.value?.blogs ?? []);
const gallery = computed(() => data.value?.gallery ?? []);

const promo = computed<Blog | null>(() => blogs.value[0] ?? null);
const basicPrice = computed(() => catalog.basicPrice?.amount ?? null);

const promoExcerpt = computed(() => {
  if (!promo.value) return "";
  const text = promo.value.content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 290 ? `${text.slice(0, 290)}.......` : text;
});

const newsletterMail = ref("");
const newsletterOpen = ref(false);
const contact = reactive({
  name: "",
  email: "",
  subject: "",
  message: "",
});
const contactPending = ref(false);

function playTrack(track: Beat) {
  player.play({ title: track.title, cover: track.cover, sample: track.sample });
}

function addBeat(track: Beat) {
  if (!cart.addBeat(track)) {
    toast.error("Beat Already In Cart");
    return;
  }
  toast.success("Beat Added To Cart!");
}

function viewBlog(blog: Blog) {
  const title = blog.title.toLowerCase().replace(/ /g, "-");
  navigateTo(`/blogpost/${blog.id}/${title}`);
}

function viewDrumkit(kit: Drumkit) {
  const title = kit.title.toLowerCase().replace(/ /g, "-");
  navigateTo(`/drumkit/show/${kit.id}/${title}`);
}

async function subscribe() {
  if (!newsletterMail.value) {
    toast.error("Enter A Valid Email");
    return;
  }

  try {
    const message = await subscribeNewsletter(newsletterMail.value);
    toast.success(message);
    newsletterMail.value = "";
    newsletterOpen.value = false;
  }
  catch {
    toast.error("Please Try Subscribing Again!");
  }
}

async function sendMsg() {
  if (
    !contact.name
    || !contact.email
    || !contact.subject
    || !contact.message
  ) {
    toast.error("Check Your Fields");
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
    toast.error("Please Try Sending Again!");
  }
  finally {
    contactPending.value = false;
  }
}
</script>

<template>
  <div id="home">
    <div v-if="pending" class="flex justify-center p-8">
      <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-accent border-y-transparent" aria-label="Loading" />
    </div>

    <div
      id="hero"
      class="flex min-h-[420px] flex-col px-4 pt-4"
      :style="{
        background: promo
          ? `linear-gradient(rgba(17, 17, 17, 0.55), rgba(17, 17, 17, 0.55)), url(${promo.image})`
          : undefined,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backdropFilter: 'blur(28px)',
      }"
    >
      <span class="mt-[15px] flex text-[1.5rem] font-light italic text-white">Whats New?</span>

      <div v-if="promo" class="flex h-full items-center justify-between px-[200px] py-10 max-[1200px]:px-16 max-[761px]:flex-col max-[761px]:gap-6 max-[761px]:px-4">
        <div class="h-full w-1/2 max-[761px]:w-full">
          <img
            class="w-full rounded-[15px] object-cover"
            height="350"
            :src="promo.image"
            :alt="promo.title.toLowerCase().replace(' ', '-')"
          >
        </div>
        <div class="flex h-full w-1/2 flex-col px-[30px] py-[5px] max-[761px]:w-full max-[761px]:px-0">
          <div class="text-[2.6rem] leading-none text-white max-[761px]:text-[2rem]">{{ promo.title }}</div>
          <div class="mt-2">
            <span class="mt-10 inline-block min-w-[40%] bg-[#908887aa] px-[15px] py-[5px] text-[0.7rem] text-white">{{ promo.category }}</span>
          </div>
          <div class="mt-[30px] text-[0.8rem] text-white">{{ promoExcerpt }}</div>
          <div class="mt-[25px] flex items-center justify-center text-white">
            <div class="w-full">
              <button class="ml-auto block w-2/5 cursor-pointer border-0 bg-white px-[25px] py-[10px] font-extrabold text-[#111] max-[761px]:w-full" @click.prevent="viewBlog(promo)">READ</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="beats" class="my-12">
      <h2 class="text-center text-[2rem] font-bold tracking-[0.04em]">BEATS</h2>

      <!-- Mobile rows -->
      <div class="mx-auto mt-4 w-[94%] md:hidden">
        <div
          v-for="track in beats"
          :key="`m-${track.id}`"
          class="mt-[5px] flex h-[60px] items-center justify-between border-b-2 border-black/10"
        >
          <button type="button" class="shrink-0 cursor-pointer border-0 bg-transparent p-0" @click="playTrack(track)">
            <img
              class="h-[50px] w-[50px] object-cover"
              :src="track.cover"
              :alt="`${track.title.slice(0, 10)} Beat Cover`"
            >
          </button>
          <button type="button" class="min-w-0 flex-1 cursor-pointer border-0 bg-transparent px-[5px] text-left" @click="playTrack(track)">
            <span class="block truncate text-[0.8rem] text-body">{{ track.title }}</span>
          </button>
          <div class="shrink-0 text-center">
            <p v-if="!track.isPaid" class="m-auto flex h-5 w-[50px] items-center justify-center rounded-[10px] bg-[#f4f3f177] text-[14px] font-medium text-black">
              FREE
            </p>
            <button
              v-else
              type="button"
              class="m-auto flex h-10 w-[70px] cursor-pointer items-center justify-center gap-1 rounded-[10px] border-0 bg-[orangered] text-[14px] font-light text-white"
              @click="addBeat(track)"
            >
              <Icon name="mdi:cart" aria-hidden="true" />
              <span class="text-[14px]">{{ basicPrice ? `$${basicPrice}` : 'ADD' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Desktop rows -->
      <div id="beatList" class="mx-auto my-4 hidden w-full px-[15px] md:block bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
        <div class="mb-3 flex flex-wrap text-sm font-semibold tracking-[0.04em] text-body">
          <div class="w-[8.333%]">COVER</div>
          <div class="w-[33.333%]">TITLE</div>
          <div class="w-[16.666%]">BPM &amp; KEY</div>
          <div class="w-[25%]">TAGS</div>
          <div class="w-[16.666%] text-center">LICENSE</div>
        </div>

        <div
          v-for="track in beats"
          :key="track.id"
          class="mt-[5px] flex h-[60px] flex-wrap items-center border-b-2 border-black/10"
        >
          <div class="w-[8.333%]">
            <button type="button" class="cursor-pointer border-0 bg-transparent p-0" @click="playTrack(track)">
              <img
                class="h-[50px] w-[50px] object-cover"
                :src="track.cover"
                :alt="`${track.title.slice(0, 10)} Beat Cover`"
              >
            </button>
          </div>
          <div class="w-[33.333%]">
            <button type="button" class="cursor-pointer border-0 bg-transparent p-0 text-left font-bold text-body" @click="playTrack(track)">
              {{ track.title }}
            </button>
          </div>
          <div class="w-[16.666%]">
            <span class="italic text-body">{{ track.bpmkey }}</span>
          </div>
          <div class="flex w-[25%] flex-wrap gap-x-1 text-sm text-[#666]">
            <span v-for="tag in track.tags.split(',')" :key="tag">#{{ tag }}</span>
          </div>
          <div class="w-[16.666%] text-center">
            <p v-if="!track.isPaid" class="m-auto flex h-10 w-[100px] items-center justify-center rounded-[10px] bg-[#f4f3f177] font-medium text-black">
              FREE
            </p>
            <button
              v-else
              type="button"
              class="m-auto flex h-10 w-[100px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border-0 bg-[orangered] font-light text-white"
              :aria-label="`Add ${track.title} to cart`"
              @click="addBeat(track)"
            >
              <Icon name="mdi:cart" aria-hidden="true" />
              <span class="text-[20px]">{{ basicPrice ? `$${basicPrice}` : 'ADD' }}</span>
            </button>
          </div>
        </div>
      </div>

      <div id="more-beats" class="mx-auto mt-4 flex w-full justify-center px-[15px] bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
        <NuxtLink to="/tracks" class="inline-block rounded bg-[#007bff] px-4 py-2 text-white no-underline hover:bg-[#0069d9]">BROWSE BEATS</NuxtLink>
      </div>
    </div>

    <div id="drumkits" class="my-12">
      <h2 class="text-center text-[2rem] font-bold tracking-[0.04em]">DRUMKITS</h2>
      <div
        class="mx-auto my-4 flex w-full max-w-[1200px] flex-wrap px-4"
        :class="drumkits.length === 1 ? 'justify-center' : 'justify-center gap-2 md:justify-between'"
      >
        <DrumkitCard
          v-for="kit in drumkits"
          :key="kit.id"
          :kit="kit"
          @view="viewDrumkit"
        />
      </div>
      <div id="more-kits" class="mx-auto flex w-full justify-center px-[15px] bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
        <NuxtLink to="/soundkits" class="inline-block rounded bg-[#007bff] px-4 py-2 text-white no-underline hover:bg-[#0069d9]">ALL SOUND KITS</NuxtLink>
      </div>
    </div>

    <div id="front-blogs" class="my-12">
      <h2 class="text-center text-[2rem] font-bold tracking-[0.04em]">BLOG</h2>

      <section class="mx-auto my-4 flex w-full max-w-[1200px] flex-wrap justify-center">
        <BlogCard
          v-for="blog in blogs"
          :key="blog.id"
          :blog="blog"
          @view="viewBlog"
        />
      </section>

      <div class="flex justify-center">
        <NuxtLink to="/blog-posts" class="inline-block rounded bg-[#007bff] px-4 py-2 text-white no-underline hover:bg-[#0069d9]">
          MORE STORIES
        </NuxtLink>
      </div>
    </div>

    <div id="gallery" class="my-12">
      <h2 class="text-center text-[2rem] font-bold tracking-[0.04em]">GALLERY</h2>
      <div class="mx-auto w-full max-w-[1200px] columns-1 gap-4 px-4 sm:columns-2 lg:columns-3">
        <div v-for="image in gallery" :key="image.id" class="mb-4 break-inside-avoid overflow-hidden rounded-sm">
          <img loading="lazy" :src="image.img_url" :alt="image.name.toLowerCase()" class="block h-auto w-full transition-transform duration-300 hover:scale-[1.03]">
        </div>
      </div>
    </div>

    <div id="sign-up" class="my-12 flex h-[200px] flex-col items-center justify-center bg-[#152238] text-white">
      <h4 class="text-center text-[1.5rem] font-medium">SIGN UP FOR OUR NEWSLETTER</h4>
      <input id="checkbox" v-model="newsletterOpen" class="c-checkbox" type="checkbox">
      <div class="c-formContainer">
        <form class="c-form" @submit.prevent="subscribe">
          <input
            v-model="newsletterMail"
            class="c-form__input"
            placeholder="E-mail"
            type="email"
            pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{1,63}$"
            required
          >
          <label class="c-form__buttonLabel" for="checkbox">
            <button class="c-form__button" type="submit">Send</button>
          </label>
          <label class="c-form__toggle" for="checkbox" data-title="Notify me" />
        </form>
      </div>
    </div>

    <div id="contact" class="mx-auto my-12 w-full px-[15px] bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
      <h2 class="text-center text-[2rem] font-bold tracking-[0.04em]">CONTACT</h2>
      <form class="mx-auto flex w-full flex-col items-center justify-center" @submit.prevent="sendMsg">
        <MaterialField
          id="name"
          v-model="contact.name"
          label="First Name"
          name="name"
          placeholder="Put Only Your First Name"
          pattern="[aA-zZ]{2,}"
          title="The name MUST Contain Letters Only!"
          required
        />
        <MaterialField
          id="email"
          v-model="contact.email"
          label="Email"
          type="email"
          name="email"
          placeholder="Email"
          pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
          title="The email must be Valid like abc@xyz.com"
          required
        />
        <MaterialField
          id="subject"
          v-model="contact.subject"
          label="Subject"
          name="subject"
          placeholder="subject"
          required
        />
        <MaterialField
          id="message"
          v-model="contact.message"
          label="Message"
          name="message"
          placeholder="message"
          multiline
          required
        />
        <button class="cursor-pointer rounded border-0 bg-[#111] px-8 py-3 font-bold tracking-[0.08em] text-white transition-colors hover:bg-[#333] disabled:cursor-wait disabled:opacity-70" type="submit" :disabled="contactPending">
          {{ contactPending ? 'SENDING...' : 'SEND' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* scoped-exception: newsletter toggle checkbox and pseudo-element animation */
.c-checkbox {
  display: none;
}

.c-checkbox:checked + .c-formContainer .c-form {
  width: 37.5em;
}

.c-checkbox:checked + .c-formContainer .c-form__toggle {
  visibility: hidden;
  opacity: 0;
  transform: scale(0.7);
}

.c-checkbox:checked + .c-formContainer .c-form__input,
.c-checkbox:checked + .c-formContainer .c-form__buttonLabel {
  transition: 0.2s 0.1s;
  visibility: visible;
  opacity: 1;
  transform: scale(1);
}

.c-formContainer,
.c-form,
.c-form__toggle {
  width: 20em;
  height: 4.25em;
}

.c-formContainer {
  position: relative;
  margin-top: 10px;
  font-weight: 700;
}

.c-form,
.c-form__toggle {
  position: absolute;
  border-radius: 6.25em;
  background-color: #ffffff;
  transition: 0.2s;
}

.c-form {
  left: 50%;
  transform: translateX(-50%);
  padding: 0.625em;
  box-sizing: border-box;
  box-shadow: 0 0.125em 0.3125em rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
}

.c-form__toggle {
  color: orangered;
  top: 0;
  cursor: pointer;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.c-form__toggle::before {
  font-size: 1.75em;
  content: attr(data-title);
}

.c-form__input,
.c-form__button {
  font: inherit;
  border: 0;
  outline: 0;
  border-radius: 5em;
  box-sizing: border-box;
}

.c-form__input,
.c-form__buttonLabel {
  font-size: 1.75em;
  opacity: 0;
  visibility: hidden;
  transform: scale(0.7);
  transition: 0s;
}

.c-form__input {
  color: #ff7b73;
  height: 100%;
  width: 100%;
  padding: 0 0.714em;
}

.c-form__input::placeholder {
  color: currentColor;
}

.c-form__buttonLabel {
  color: #ffaea9;
  height: 100%;
  width: auto;
}

.c-form__button {
  color: white;
  padding: 0;
  height: 100%;
  width: 5em;
  background-color: orangered;
}

@media (max-width: 760px) {
  .c-formContainer,
  .c-form,
  .c-form__toggle {
    width: min(20em, 90vw);
  }

  .c-checkbox:checked + .c-formContainer .c-form {
    width: min(37.5em, 92vw);
  }
}

@media (max-width: 523px) {
  .c-form__input,
  .c-form__buttonLabel {
    font-size: 1.2em;
  }
}
</style>
