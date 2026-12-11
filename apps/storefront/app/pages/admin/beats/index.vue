<script setup lang="ts">
import type { BeatAdmin, BeatFormPayload, Paginated } from "#shared/types";

definePageMeta({
  name: "adminBeats",
  layout: "admin",
  middleware: "auth",
});

useSeo("Admin Beats");

const router = useRouter();
const catalog = useCatalog();
const toast = useToast();

const page = ref(1);

const { data, pending, refresh } = await useFetch<Paginated<BeatAdmin>>(
  "/api/admin/beats",
  {
    key: "admin-beats",
    query: { page },
    watch: [page],
  },
);

const beats = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
const search = ref("");

const searchableBeats = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return beats.value;

  return beats.value.filter(
    beat =>
      beat.title.toLowerCase().includes(term)
      || beat.tags.toLowerCase().includes(term),
  );
});

const addOpen = ref(false);
const licenseOpen = ref(false);
const submitting = ref(false);
const newPriceAmount = ref("");

function changePage(next: number) {
  page.value = next;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewBeat(beat: BeatAdmin) {
  const title = slugify(beat.title);
  router.push(`/admin/beats/${beat.id}/${title}`);
}

async function createNew(payload: BeatFormPayload) {
  submitting.value = true;

  try {
    const message = await createBeat(payload);
    toast.success(message);
    addOpen.value = false;
    await refresh();
  }
  catch {
    toast.error("Please Try Again!");
  }
  finally {
    submitting.value = false;
  }
}

async function savePrice(id: number) {
  if (!newPriceAmount.value) {
    toast.error("Enter A Price First!");
    return;
  }

  try {
    const message = await catalog.savePrice(id, newPriceAmount.value);
    toast.success(message);
    newPriceAmount.value = "";
  }
  catch {
    toast.error("Price Update Failed!");
  }
}
</script>

<template>
  <div class="flex w-full justify-center py-4">
    <div class="flex min-h-[80vh] w-[98%] flex-col rounded-[10px] bg-white">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3">
        <h3 class="mb-2 text-[1.75rem] font-medium leading-tight">
          Beats
        </h3>
        <SearchInput
          v-model="search"
          placeholder="Search Beats ..."
        />
        <div class="flex gap-2">
          <button
            class="inline-flex cursor-pointer items-center rounded-full border-0 bg-[#007bff] px-4 py-2 text-sm font-semibold text-white"
            @click="addOpen = true"
          >
            <Icon
              name="lucide:pencil"
              class="mr-2"
              aria-hidden="true"
            />NEW
          </button>
          <button
            class="inline-flex cursor-pointer items-center rounded-full border-0 bg-[#28a745] px-4 py-2 text-sm font-semibold text-white"
            aria-label="Edit license prices"
            @click="licenseOpen = true"
          >
            <Icon
              name="lucide:dollar-sign"
              class="mr-2"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div class="flex flex-1 flex-col bg-[#ebecf1] px-3 pt-3">
        <div
          id="labels"
          class="my-[2px] hidden rounded-[3px] bg-[#c6c8ca22] p-[3px] font-bold md:flex md:flex-wrap"
        >
          <div
            id="cover"
            class="w-full md:w-1/12"
          >
            COVER
          </div>
          <div
            id="title"
            class="w-full md:w-4/12"
          >
            TITLE
          </div>
          <div
            id="bpm"
            class="w-full md:w-2/12"
          >
            BPM &amp; KEY
          </div>
          <div
            id="actions"
            class="w-full md:w-4/12 text-center"
          >
            TAGS
          </div>
          <div
            id="price"
            class="w-full md:w-1/12 text-center"
          >
            LICENSE
          </div>
        </div>

        <LoadingSkeleton
          v-if="pending"
          :rows="6"
        />

        <template v-else>
          <button
            v-for="track in searchableBeats"
            :key="track.id"
            type="button"
            class="my-[2px] flex w-full cursor-pointer flex-wrap items-center rounded-[3px] border-0 bg-white p-[3px] text-left hover:bg-linear-to-br hover:from-[#ffffffaa] hover:to-[#ffffffee] hover:shadow-[3px_3px_5px_#ebecf2,-3px_-3px_5px_#ebecf2]"
            @click="viewBeat(track)"
          >
            <div class="w-full md:w-1/12">
              <img
                class="h-[50px] w-[50px] object-cover"
                :src="track.cover"
                :alt="track.title"
                height="50"
                width="50"
              >
            </div>
            <div class="w-full md:w-4/12">
              <span>{{ track.title }}</span>
            </div>
            <div class="w-full md:w-2/12">
              <span>{{ track.bpmkey }}</span>
            </div>
            <div class="w-full text-center text-xs max-md:hidden md:w-4/12">
              <span
                v-for="tag in track.tags.split(',')"
                :key="tag"
                class="mx-[3px] inline-block rounded-[5px] bg-[#908887] px-[7px] py-[3px] text-white"
              >
                #{{ tag }}
              </span>
            </div>
            <div class="w-full text-center md:w-1/12">
              <p
                v-if="!track.isPaid"
                class="m-0 h-[20%] text-center text-[13px]"
              >
                <span class="text-xl">FREE</span>
              </p>
              <p
                v-else
                class="m-0 h-[20%] text-center text-[13px] text-[#111]"
              >
                <Icon
                  name="lucide:lock"
                  aria-hidden="true"
                />
                <span class="text-xl">
                  ${{ catalog.basicPrice?.amount ?? '—' }}
                </span>
              </p>
            </div>
          </button>

          <EmptyState
            v-if="!searchableBeats.length"
            title="No beats found"
            :message="search ? `Nothing matches “${search}”.` : 'Add your first beat.'"
          />
        </template>
      </div>

      <div class="flex justify-end px-4 pb-2">
        <PaginationControls
          v-if="meta"
          :current-page="meta.current_page"
          :last-page="meta.last_page"
          :disabled="pending"
          @change="changePage"
        />
      </div>
    </div>

    <BaseModal
      v-model:open="licenseOpen"
      title="License"
    >
      <div
        v-for="price in catalog.prices"
        :key="price.id"
        class="m-0 mb-2 flex flex-wrap items-center"
      >
        <span class="w-full md:w-4/12">{{ price.name }}</span>
        <span class="w-full md:w-2/12">${{ price.amount }}</span>
        <label
          class="sr-only"
          :for="`price-${price.id}`"
        >New price</label>
        <input
          :id="`price-${price.id}`"
          v-model="newPriceAmount"
          type="text"
          class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff] md:w-4/12"
          placeholder="Enter Price"
        >
        <button
          type="button"
          class="w-full cursor-pointer border-0 bg-transparent text-[1.4rem] md:w-2/12"
          :aria-label="`Save ${price.name} price`"
          @click="savePrice(price.id)"
        >
          &check;
        </button>
      </div>
    </BaseModal>

    <BaseModal
      v-model:open="addOpen"
      title="Add Beat"
      size="lg"
    >
      <BeatForm
        :submitting="submitting"
        submit-label="Post"
        @submit="createNew"
      >
        <template #actions="{ submitting: busy }">
          <button
            type="button"
            class="inline-flex cursor-pointer items-center rounded border-0 bg-[#6c757d] px-4 py-2 text-white"
            @click="addOpen = false"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
            :disabled="busy"
          >
            {{ busy ? 'Posting...' : 'Post' }}
          </button>
        </template>
      </BeatForm>
    </BaseModal>
  </div>
</template>
