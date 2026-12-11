<script setup lang="ts">
import type { BeatAdmin, BeatFormPayload } from "#shared/types";

definePageMeta({
  name: "viewBeat",
  layout: "admin",
  middleware: "auth",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const router = useRouter();
const catalog = useCatalog();
const toast = useToast();
const { confirm } = useConfirm();

const id = computed(() => Number(route.params.id));

const { data: beat, pending, error, refresh } = await useFetch<BeatAdmin>(
  () => `/api/admin/beats/${id.value}`,
  { key: "admin-beat", watch: [id] },
);

useSeoMeta({
  title: () => `${beat.value?.title ?? "Beat"} - Admin - Musiclist`,
});

const editOpen = ref(false);
const submitting = ref(false);

const licenses = computed(() => [
  { label: "Basic", price: catalog.priceFor("BSC") },
  { label: "Premium", price: catalog.priceFor("PRE") },
  { label: "Unlimited", price: catalog.priceFor("UNL") },
]);

async function update(payload: BeatFormPayload) {
  if (!beat.value) return;
  submitting.value = true;

  try {
    const message = await updateBeat(beat.value.id, payload);
    toast.success(message);
    editOpen.value = false;
    await refresh();
  }
  catch {
    toast.error("Please Try Again!");
  }
  finally {
    submitting.value = false;
  }
}

async function remove() {
  if (!beat.value) return;

  const confirmed = await confirm({
    title: "Delete Beat?",
    text: "You won't be able to revert this!",
    confirmText: "Yes, delete it!",
  });

  if (!confirmed) return;

  try {
    const message = await deleteBeat(beat.value.id);
    toast.success(message);
    await navigateTo("/admin/beats");
  }
  catch {
    toast.error("Delete Failed!");
  }
}
</script>

<template>
  <div class="p-2">
    <div v-if="pending">
      <LoadingSpinner />
    </div>

    <EmptyState
      v-else-if="error || !beat"
      title="Beat not found"
      message="It may have been deleted."
    >
      <NuxtLink
        to="/admin/beats"
        class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
      >Back to beats</NuxtLink>
    </EmptyState>

    <div
      v-else
      class="min-h-[70vh] rounded-[10px] bg-white pb-6"
    >
      <div class="flex flex-wrap items-center justify-between gap-4 p-4">
        <button
          class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#111111cc] text-white transition duration-300 hover:scale-110 hover:bg-[#cccccc99] hover:text-[#111111]"
          aria-label="Go back"
          @click="router.back()"
        >
          <Icon
            name="lucide:arrow-left"
            aria-hidden="true"
          />
        </button>

        <div class="min-w-0 flex-1">
          <SimplePlayer
            :music="{ title: beat.title, cover: beat.cover, sample: beat.sample }"
          />
        </div>

        <div class="flex gap-2 p-2">
          <button
            class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#007bff] text-white transition duration-300 hover:scale-110"
            aria-label="Edit beat"
            @click="editOpen = true"
          >
            <Icon
              name="lucide:pencil"
              aria-hidden="true"
            />
          </button>
          <button
            class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[orangered] text-white transition duration-300 hover:scale-110"
            aria-label="Delete beat"
            @click="remove"
          >
            <Icon
              name="lucide:trash-2"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div class="flex flex-col items-center gap-8 px-3 pt-2 md:flex-row md:items-start">
        <div class="w-full max-w-[320px]">
          <img
            class="w-full rounded-lg object-cover"
            :src="beat.cover"
            :alt="beat.title"
            height="300"
          >
        </div>

        <div class="flex-1 pt-4">
          <h3 class="mb-2 text-[1.75rem] font-medium leading-tight">
            Details
          </h3>
          <div class="flex pt-3">
            <span class="font-bold">TAGS :</span>
            <div class="flex flex-wrap">
              <span
                v-for="tag in beat.tags.split(',')"
                :key="tag"
                class="mx-1 inline-flex rounded bg-[#343a40] px-3 py-1 text-xs text-white"
              >
                #{{ tag }}
              </span>
            </div>
          </div>

          <div class="pt-2">
            <span class="font-bold">BPM &amp; KEY : </span>{{ beat.bpmkey }}
          </div>

          <div class="pt-2">
            <span class="font-bold">{{ beat.title }}</span> is
            {{ beat.isPaid ? 'For Sale' : 'Not For Sale' }}.
            <div class="pt-2 font-bold">
              Pick Your Package Below :
            </div>
            <div class="mt-4 flex flex-wrap gap-4">
              <button
                v-for="license in licenses"
                :key="license.label"
                class="cursor-pointer rounded-lg border-0 px-5 py-3 font-semibold text-[#111]"
                :disabled="!license.price"
              >
                {{ license.label }}
                {{ license.price ? `$${license.price.amount}` : '—' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <BaseModal
      v-model:open="editOpen"
      title="Edit Beat"
      size="lg"
    >
      <BeatForm
        v-if="beat"
        :beat="beat"
        :submitting="submitting"
        submit-label="Update"
        @submit="update"
      >
        <template #actions="{ submitting: busy }">
          <button
            type="button"
            class="inline-flex cursor-pointer items-center rounded border-0 bg-[#6c757d] px-4 py-2 text-white"
            @click="editOpen = false"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
            :disabled="busy"
          >
            {{ busy ? 'Posting...' : 'Update' }}
          </button>
        </template>
      </BeatForm>
    </BaseModal>
  </div>
</template>
