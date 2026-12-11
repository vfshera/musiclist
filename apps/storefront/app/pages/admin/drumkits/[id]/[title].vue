<script setup lang="ts">
import type { DrumkitAdmin, DrumkitFormPayload } from "#shared/types";

definePageMeta({
  name: "viewDrumkit",
  layout: "admin",
  middleware: "auth",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { confirm } = useConfirm();

const id = computed(() => Number(route.params.id));

const { data: drumkit, pending, error, refresh } = await useFetch<DrumkitAdmin>(
  () => `/api/admin/drumkits/${id.value}`,
  { key: "admin-drumkit", watch: [id] },
);

useSeoMeta({
  title: () => `${drumkit.value?.title ?? "Drumkit"} - Admin - Musiclist`,
});

const editOpen = ref(false);
const submitting = ref(false);

async function update(payload: DrumkitFormPayload) {
  if (!drumkit.value) return;
  submitting.value = true;

  try {
    const message = await updateDrumkit(drumkit.value.id, payload);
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
  if (!drumkit.value) return;

  const confirmed = await confirm({
    title: "Delete Drumkit?",
    text: "You won't be able to revert this!",
    confirmText: "Yes, delete it!",
  });

  if (!confirmed) return;

  try {
    const message = await deleteDrumkit(drumkit.value.id);
    toast.success(message);
    await navigateTo("/admin/drumkits");
  }
  catch {
    toast.error("Delete Failed!");
  }
}
</script>

<template>
  <div class="p-4">
    <div v-if="pending">
      <LoadingSpinner />
    </div>

    <EmptyState
      v-else-if="error || !drumkit"
      title="Drumkit not found"
      message="It may have been deleted."
    >
      <NuxtLink
        to="/admin/drumkits"
        class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
      >Back to drumkits</NuxtLink>
    </EmptyState>

    <div
      v-else
      class="min-h-[70vh] rounded-[10px] bg-white p-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-4">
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
            :music="{
              title: `${drumkit.type} - ${drumkit.title}`,
              cover: drumkit.image,
              sample: drumkit.sample,
            }"
          />
        </div>

        <div class="flex gap-2 p-2">
          <button
            class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#007bff] text-white transition duration-300 hover:scale-110"
            aria-label="Edit drumkit"
            @click="editOpen = true"
          >
            <Icon
              name="lucide:pencil"
              aria-hidden="true"
            />
          </button>
          <button
            class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[orangered] text-white transition duration-300 hover:scale-110"
            aria-label="Delete drumkit"
            @click="remove"
          >
            <Icon
              name="lucide:trash-2"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div class="flex w-full flex-col gap-8 p-4 md:flex-row">
        <div class="w-full md:w-5/12">
          <div
            class="mt-5 h-[320px] rounded-lg bg-cover bg-center"
            :style="{ backgroundImage: `url(${drumkit.image})` }"
            role="img"
            :aria-label="`${drumkit.title} cover`"
          />
        </div>

        <div class="w-full pt-8 md:w-6/12">
          <h3 class="mb-2 text-[1.75rem] font-medium leading-tight">
            {{ drumkit.title }}
            <span
              class="rounded-[5px] px-[10px] py-[3px] text-[1.1rem] font-bold text-white"
              :class="drumkit.isFree ? 'bg-[mediumseagreen]' : 'bg-[orangered]'"
            >
              {{ drumkit.dprice }}
            </span>
          </h3>
          <div
            class="drumkit-about text-sm"
            v-html="drumkit.about"
          />
          <p class="mt-4 break-all text-sm">
            <span class="font-bold">Download :</span>
            <a
              class="text-[#666] hover:text-[#57b846]"
              :href="drumkit.drumlink"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ drumkit.drumlink }}
            </a>
          </p>
        </div>
      </div>
    </div>

    <BaseModal
      v-model:open="editOpen"
      title="Update Drumkit"
      size="lg"
    >
      <DrumkitForm
        v-if="drumkit"
        :drumkit="drumkit"
        :submitting="submitting"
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
      </DrumkitForm>
    </BaseModal>
  </div>
</template>

<style scoped>
/* scoped-exception: v-html drumkit description */
.drumkit-about :deep(p) {
  margin: 0 0 1rem;
  line-height: 1.7;
}

.drumkit-about :deep(ul),
.drumkit-about :deep(ol) {
  margin: 0 0 1rem;
  padding-left: 1.5rem;
}

.drumkit-about :deep(ul) {
  list-style: disc;
}

.drumkit-about :deep(ol) {
  list-style: decimal;
}

.drumkit-about :deep(li) {
  margin: 0.25rem 0;
  line-height: 1.7;
}

.drumkit-about :deep(a) {
  color: var(--color-brand-blue);
  text-decoration: underline;
}

.drumkit-about :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
