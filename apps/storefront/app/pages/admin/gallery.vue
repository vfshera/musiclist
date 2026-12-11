<script setup lang="ts">
import type { GalleryImage, Paginated } from "#shared/types";

definePageMeta({
  name: "adminGallery",
  layout: "admin",
  middleware: "auth",
});

useSeo("Admin Gallery");

const toast = useToast();
const { confirm } = useConfirm();

const page = ref(1);

const { data, pending, refresh } = await useFetch<Paginated<GalleryImage>>(
  "/api/admin/gallery",
  {
    key: "admin-gallery",
    query: { page },
    watch: [page],
  },
);

const images = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);

const search = ref("");
const searchableGallery = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return images.value;

  return images.value.filter(image =>
    image.name.toLowerCase().includes(term),
  );
});

const addOpen = ref(false);
const viewOpen = ref(false);
const submitting = ref(false);
const image = ref<File | null>(null);
const current = ref<GalleryImage | null>(null);

function changePage(next: number) {
  page.value = next;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewImage(item: GalleryImage) {
  current.value = item;
  viewOpen.value = true;
}

function resetForm() {
  image.value = null;
}

async function createNew() {
  if (!image.value) {
    toast.error("Choose An Image!");
    return;
  }

  submitting.value = true;

  try {
    const message = await createGalleryImage({ image: image.value });
    toast.success(message);
    addOpen.value = false;
    resetForm();
    await refresh();
  }
  catch {
    toast.error("Please Try Again!");
  }
  finally {
    submitting.value = false;
  }
}

async function removeImage() {
  if (!current.value) return;

  const confirmed = await confirm({
    title: "Delete Image?",
    text: "You won't be able to revert this!",
    confirmText: "Yes, delete it!",
  });

  if (!confirmed) return;

  try {
    const message = await deleteGalleryImage(current.value.id);
    toast.success(message);
    viewOpen.value = false;
    await refresh();
  }
  catch {
    toast.error("Delete Failed!");
  }
}
</script>

<template>
  <div class="flex w-full justify-center py-4">
    <div class="flex min-h-[80vh] w-[98%] flex-col rounded-[10px] bg-white">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3">
        <h3 class="mb-2 text-[1.75rem] font-medium leading-tight">
          Gallery
        </h3>
        <SearchInput
          v-model="search"
          placeholder="Search gallery ..."
        />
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
      </div>

      <div class="grid flex-1 auto-rows-min grid-cols-2 gap-4 px-3 pt-3 md:grid-cols-3 xl:grid-cols-4">
        <LoadingSkeleton
          v-if="pending"
          :rows="3"
        />

        <template v-else>
          <button
            v-for="item in searchableGallery"
            :key="item.id"
            type="button"
            class="relative cursor-pointer overflow-hidden rounded-[10px] border-0 bg-white p-0 leading-none shadow-[0_4px_8px_0_rgba(0,0,0,0.1),0_6px_20px_0_rgba(0,0,0,0.1)] transition-transform duration-100 hover:scale-[1.02]"
            @click="viewImage(item)"
          >
            <img
              class="h-[160px] w-full object-cover"
              :src="item.img_url"
              :alt="item.name"
            >
            <span class="absolute bottom-0 left-0 z-[2] bg-white px-[18px] py-[6px] text-xs text-[#111111]">{{ item.name.slice(0, 3) }}</span>
          </button>

          <EmptyState
            v-if="!searchableGallery.length"
            title="No images found"
            :message="search ? `Nothing matches “${search}”.` : 'Add your first image.'"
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
      v-model:open="addOpen"
      title="Add Gallery Image"
      size="lg"
    >
      <FileInput
        v-model="image"
        label="Image"
        accept="image/*"
        hint="1000px by 800px"
      />

      <template #footer>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center rounded border-0 bg-[#6c757d] px-4 py-2 text-white"
          @click="addOpen = false"
        >
          Cancel
        </button>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
          :disabled="submitting"
          @click="createNew"
        >
          {{ submitting ? 'Posting...' : 'Post' }}
        </button>
      </template>
    </BaseModal>

    <BaseModal
      v-model:open="viewOpen"
      size="lg"
      :title="current?.name ?? 'Gallery image'"
    >
      <img
        v-if="current"
        class="max-h-[70vh] w-full object-contain"
        :src="current.img_url"
        :alt="current.name"
      >

      <template #footer>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center rounded border-0 bg-[#6c757d] px-4 py-2 text-white"
          @click="viewOpen = false"
        >
          Cancel
        </button>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
          @click="removeImage"
        >
          Delete
        </button>
      </template>
    </BaseModal>
  </div>
</template>
