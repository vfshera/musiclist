<script setup lang="ts">
import type { Drumkit } from "#shared/types";

definePageMeta({
  name: "drumkitView",
  layout: "default",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const router = useRouter();
const player = usePlayerStore();
const cart = useCartStore();
const toast = useToast();

const id = computed(() => Number(route.params.id));

const { data: drumkit, pending, error } = await useFetch<Drumkit>(
  () => `/api/drumkits/${id.value}`,
  { key: "drumkit", watch: [id] },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage ?? "Drumkit not found",
  });
}

const downloadOpen = ref(false);
const shareOpen = ref(false);
const downloading = ref(false);

const title = computed(() => drumkit.value?.title ?? "Drumkit");
const type = computed(() => drumkit.value?.type ?? "");
const dprice = computed(() => drumkit.value?.dprice ?? "");
const isFree = computed(() => drumkit.value?.isFree ?? false);

useSeoMeta({
  title: () => `${title.value} ${type.value} - Musiclist`,
  description: () => drumkit.value?.about?.replace(/<[^>]*>/g, " ").slice(0, 160),
  ogImage: () => drumkit.value?.image,
});

onMounted(() => {
  if (drumkit.value) playKit(drumkit.value);
});

function playKit(kit: Drumkit) {
  player.play({
    title: `${kit.type} - ${kit.title}`,
    cover: kit.image,
    sample: kit.sample,
  });
}

async function downloadKit() {
  if (!drumkit.value) return;

  downloading.value = true;

  try {
    const blob = await downloadDrumkit(drumkit.value.id);
    saveBlob(blob, `${slugify(drumkit.value.title)}.zip`);
    toast.success("Downloading!");
  }
  catch {
    toast.error("Download failed. Try again.");
  }
  finally {
    downloading.value = false;
    downloadOpen.value = false;
  }
}

function confirmAction() {
  if (!drumkit.value) return;

  if (isFree.value) {
    void downloadKit();
    return;
  }

  if (!cart.addKit(drumkit.value)) {
    toast.error("Kit Already In Cart");
  }
  else {
    toast.success("Kit Added To Cart!");
  }

  downloadOpen.value = false;
}
</script>

<template>
  <div class="drumkit container">
    <div v-if="pending" class="page-loading">
      <div class="lds-dual-ring" />
    </div>

    <EmptyState
      v-else-if="!drumkit"
      title="Drumkit not found"
      message="This drumkit may have been removed."
    >
      <NuxtLink to="/soundkits" class="btn btn-primary">Browse drumkits</NuxtLink>
    </EmptyState>

    <template v-else>
      <div class="drumkit-outer">
        <button class="back-btn p-2" aria-label="Go back" @click="router.back()">
          <i class="ti-arrow-left" aria-hidden="true" />
        </button>

        <div class="drumkit-inner">
          <div class="kit-sample-img col-md-5">
            <div
              class="drumkit-header mt-5"
              :style="{ backgroundImage: `url(${drumkit.image})` }"
              role="img"
              :aria-label="`${drumkit.title} cover`"
            />
          </div>

          <div class="drumkit-info col-md-6">
            <h3 class="drumkit-title">
              {{ drumkit.title }}
              <span :class="drumkit.isFree ? 'price-tag-free' : 'price-tag-paid'">
                {{ drumkit.dprice }}
              </span>
            </h3>
            <p v-html="drumkit.about" />
            <button type="button" class="play-kit" @click="playKit(drumkit)">
              <i class="ti-control-play" aria-hidden="true" /> Preview kit
            </button>
          </div>
        </div>

        <div class="updates p-2">
          <button
            class="download-drumkit"
            :class="drumkit.isFree ? 'bg-primary' : 'bg-success'"
            :aria-label="drumkit.isFree ? 'Download drumkit' : 'Add drumkit to cart'"
            @click="downloadOpen = true"
          >
            <i :class="drumkit.isFree ? 'ti-download' : 'fa fa-usd'" aria-hidden="true" />
          </button>

          <button
            class="share-drumkit"
            aria-label="Share drumkit"
            @click="shareOpen = true"
          >
            <i class="ti-sharethis" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="m-kit">
        <div class="m-kit-sample-img">
          <div
            class="m-kit-header"
            :style="{ backgroundImage: `url(${drumkit.image})` }"
            role="img"
            :aria-label="`${drumkit.title} cover`"
          >
            <div class="updates p-2">
              <div :class="drumkit.isFree ? 'price-tag-free' : 'price-tag-paid'">
                {{ drumkit.dprice }}
              </div>
              <button
                class="download-drumkit"
                :class="drumkit.isFree ? 'bg-primary' : 'bg-success'"
                aria-label="Download or add to cart"
                @click="downloadOpen = true"
              >
                <i :class="drumkit.isFree ? 'ti-download' : 'fa fa-usd'" aria-hidden="true" />
              </button>
              <button
                class="share-drumkit"
                aria-label="Share drumkit"
                @click="shareOpen = true"
              >
                <i class="ti-sharethis" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div class="m-kit-info">
          <h3 class="drumkit-title">{{ drumkit.title }}</h3>
          <p v-html="drumkit.about" />
        </div>
      </div>

      <BaseModal v-model:open="downloadOpen" title="Confirm">
        <div class="drumkit-modal">
          <p class="drumkit-question text-center text-black">
            {{ isFree ? 'Download This Drumkit?' : `Purchase This Drumkit at ${dprice}?` }}
          </p>
          <div class="drumkit-action">
            <button class="btn-proceed" :disabled="downloading" @click="confirmAction">
              {{ downloading ? 'Downloading...' : isFree ? 'Yes' : 'Yes, Add To Cart!' }}
            </button>
            <button class="btn-cancel" @click="downloadOpen = false">No</button>
          </div>
        </div>
      </BaseModal>

      <ShareModal
        v-model:open="shareOpen"
        :title="drumkit.title"
        :summary="drumkit.about"
        :image="drumkit.image"
        shared="Drumkit"
      />
    </template>
  </div>
</template>

<style scoped>
.drumkit {
  margin-top: 60px;
  min-height: 80vh;
  padding: 2rem 15px;
}

.page-loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.price-tag-paid,
.price-tag-free {
  border-radius: 5px !important;
  padding: 3px 10px !important;
  font-weight: bold !important;
  font-size: 1.1rem;
}

.price-tag-free {
  background: white !important;
  color: black !important;
}

h3 .price-tag-free {
  background: #11111177 !important;
  color: white !important;
}

.price-tag-paid {
  background: orangered !important;
  color: white !important;
}

.drumkit-action {
  margin-top: 20px;
  display: flex;
  justify-content: space-around;
}

.btn-proceed {
  background-color: #0f6674;
  padding: 10px 50px;
  color: white;
  font-weight: bolder;
  border: 0;
  border-radius: 15px;
}

.btn-cancel {
  background-color: orangered;
  padding: 10px 50px;
  color: white;
  font-weight: bolder;
  border: 0;
  border-radius: 15px;
}

.drumkit-question {
  font-size: 1.4rem;
}

.lds-dual-ring {
  display: inline-block;
  width: 80px;
  height: 80px;
}

.lds-dual-ring::after {
  position: absolute;
  top: 50%;
  left: 47%;
  content: ' ';
  display: block;
  width: 64px;
  height: 64px;
  margin: auto;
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

.kit-sample-img {
  display: flex;
  flex-direction: column;
}

.drumkit-outer {
  margin: 50px auto 0;
  display: flex;
  justify-content: space-around;
  width: 78vw;
  padding: 10px;
  background-color: white;
  border-radius: 10px;
  position: relative;
}

.drumkit-inner {
  display: flex;
  gap: 2rem;
  width: 100%;
  padding: 1rem;
}

.drumkit-header {
  height: 320px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
}

.drumkit-info {
  padding-top: 2rem;
}

.drumkit-info p {
  color: #333;
}

.play-kit {
  border: 1px solid orangered;
  background: #fff;
  color: orangered;
  border-radius: 20px;
  padding: 0.4rem 1rem;
  margin-top: 0.5rem;
  cursor: pointer;
}

.updates {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.75rem;
  position: absolute;
  right: 1.5rem;
  top: 1.5rem;
}

.download-drumkit,
.share-drumkit {
  height: 44px;
  width: 44px;
  border: 0;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
}

.share-drumkit {
  background: #111;
}

.m-kit {
  display: none;
}

@media (max-width: 1024px) {
  .drumkit-outer {
    width: 92vw;
  }
}

@media (max-width: 760px) {
  .drumkit-outer {
    display: none;
  }

  .m-kit {
    display: block;
    margin-top: 2rem;
  }

  .m-kit-header {
    height: 300px;
    background-size: cover;
    background-position: center;
    border-radius: 8px;
    position: relative;
  }

  .m-kit-info {
    padding: 1rem 0.5rem;
  }

  .updates {
    position: static;
    flex-direction: row;
    justify-content: flex-end;
    padding: 1rem;
  }
}
</style>
