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
  <div class="mx-auto mt-[60px] min-h-[80vh] w-full px-[15px] py-8 bs-sm:max-w-[540px] md:max-w-[720px] bs-lg:max-w-[960px] bs-xl:max-w-[1140px]">
    <div v-if="pending" class="flex justify-center p-16">
      <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-accent border-y-transparent" aria-label="Loading" />
    </div>

    <EmptyState
      v-else-if="!drumkit"
      title="Drumkit not found"
      message="This drumkit may have been removed."
    >
      <NuxtLink to="/soundkits" class="inline-block rounded bg-[#007bff] px-4 py-2 text-white no-underline hover:bg-[#0069d9]">Browse drumkits</NuxtLink>
    </EmptyState>

    <template v-else>
      <!-- Desktop -->
      <div class="hidden md:block">
        <button
          class="mb-4 inline-flex cursor-pointer items-center gap-2 rounded border-0 bg-transparent p-2 text-body hover:text-accent"
          aria-label="Go back"
          @click="router.back()"
        >
          <Icon name="lucide:arrow-left" aria-hidden="true" />
        </button>

        <div class="flex flex-wrap items-start gap-6">
          <div class="w-full md:w-5/12">
            <div
              class="mt-5 h-[420px] w-full rounded-lg bg-[#cccccc33] bg-cover bg-center"
              :style="{ backgroundImage: `url(${drumkit.image})` }"
              role="img"
              :aria-label="`${drumkit.title} cover`"
            />
          </div>

          <div class="w-full md:w-6/12">
            <h3 class="mb-4 flex flex-wrap items-center gap-3 text-[2rem] font-bold text-body">
              {{ drumkit.title }}
              <span
                class="rounded-[5px] px-2.5 py-[3px] text-[1.1rem] font-bold"
                :class="drumkit.isFree ? 'bg-[#11111177] text-white' : 'bg-[orangered] text-white'"
              >
                {{ drumkit.dprice }}
              </span>
            </h3>
            <div class="drumkit-about text-[1.05rem] leading-7 text-body" v-html="drumkit.about" />
            <button
              type="button"
              class="mt-5 inline-flex cursor-pointer items-center gap-2 rounded border border-[#11111133] bg-white px-4 py-2 font-semibold text-body transition hover:bg-[#111111] hover:text-white"
              @click="playKit(drumkit)"
            >
              <Icon name="lucide:play" aria-hidden="true" /> Preview kit
            </button>
          </div>
        </div>

        <div class="mt-4 flex justify-end gap-2 p-2">
          <button
            class="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 text-white transition hover:scale-110"
            :class="drumkit.isFree ? 'bg-[#007bff]' : 'bg-[#28a745]'"
            :aria-label="drumkit.isFree ? 'Download drumkit' : 'Add drumkit to cart'"
            @click="downloadOpen = true"
          >
            <Icon :name="drumkit.isFree ? 'lucide:download' : 'lucide:dollar-sign'" aria-hidden="true" />
          </button>

          <button
            class="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#6c757d] text-white transition hover:scale-110"
            aria-label="Share drumkit"
            @click="shareOpen = true"
          >
            <Icon name="lucide:share-2" aria-hidden="true" />
          </button>
        </div>
      </div>

      <!-- Mobile -->
      <div class="flex flex-col md:hidden">
        <div class="mb-2.5 h-[35vh] bg-[#cccccc33]">
          <div
            class="flex h-full w-full flex-col justify-end bg-cover bg-center"
            :style="{ backgroundImage: `url(${drumkit.image})` }"
            role="img"
            :aria-label="`${drumkit.title} cover`"
          >
            <div class="flex items-center justify-end gap-2 p-2">
              <div
                class="rounded-[5px] px-2.5 py-[3px] text-[1.1rem] font-bold"
                :class="drumkit.isFree ? 'bg-white text-black' : 'bg-[orangered] text-white'"
              >
                {{ drumkit.dprice }}
              </div>
              <button
                class="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border-0 p-[5px] text-white"
                :class="drumkit.isFree ? 'bg-[#007bff]' : 'bg-[#28a745]'"
                aria-label="Download or add to cart"
                @click="downloadOpen = true"
              >
                <Icon :name="drumkit.isFree ? 'lucide:download' : 'lucide:dollar-sign'" size="16" aria-hidden="true" />
              </button>
              <button
                class="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#6c757d] p-[5px] text-white"
                aria-label="Share drumkit"
                @click="shareOpen = true"
              >
                <Icon name="lucide:share-2" size="16" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div class="px-1">
          <h3 class="m-0 text-[1.3rem] font-bold text-body">{{ drumkit.title }}</h3>
          <div class="drumkit-about mt-2.5 text-body" v-html="drumkit.about" />
          <button
            type="button"
            class="mt-4 inline-flex cursor-pointer items-center gap-2 rounded border border-[#11111133] bg-white px-4 py-2 font-semibold text-body"
            @click="playKit(drumkit)"
          >
            <Icon name="lucide:play" aria-hidden="true" /> Preview kit
          </button>
        </div>
      </div>

      <BaseModal v-model:open="downloadOpen" title="Confirm">
        <div class="p-2">
          <p class="m-0 text-center text-black">
            {{ isFree ? 'Download This Drumkit?' : `Purchase This Drumkit at ${dprice}?` }}
          </p>
          <div class="mt-5 flex justify-around gap-3">
            <button
              class="cursor-pointer rounded-[15px] border-0 bg-[#007bff] px-[30px] py-2.5 text-white disabled:opacity-60"
              :disabled="downloading"
              @click="confirmAction"
            >
              {{ downloading ? 'Downloading...' : isFree ? 'Yes' : 'Yes, Add To Cart!' }}
            </button>
            <button
              class="cursor-pointer rounded-[15px] border border-[#ccc] bg-white px-[30px] py-2.5 text-body"
              @click="downloadOpen = false"
            >
              No
            </button>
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
/* scoped-exception: v-html drumkit description */
.drumkit-about :deep(p) {
  margin: 0 0 0.75rem;
}

.drumkit-about :deep(ul),
.drumkit-about :deep(ol) {
  margin: 0 0 0.75rem 1.25rem;
}
</style>
