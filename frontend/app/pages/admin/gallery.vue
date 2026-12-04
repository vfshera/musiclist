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
  <div class="gallery">
    <div class="gallery-container">
      <div class="gallery-menu px-3 py-3">
        <h3>Gallery</h3>
        <SearchInput v-model="search" placeholder="Search gallery ..." />
        <button
          class="btn btn-primary rounded-pill new-btn"
          @click="addOpen = true"
        >
          <span class="ti-pencil-alt mr-2" />NEW
        </button>
      </div>

      <div class="gallery-cards px-3 pt-3">
        <LoadingSkeleton v-if="pending" :rows="3" />

        <template v-else>
          <button
            v-for="item in searchableGallery"
            :key="item.id"
            type="button"
            class="gallery-card mx-1 mb-3"
            @click="viewImage(item)"
          >
            <img :src="item.img_url" :alt="item.name">
            <span class="gimg-name">{{ item.name.slice(0, 3) }}</span>
          </button>

          <EmptyState
            v-if="!searchableGallery.length"
            title="No images found"
            :message="search ? `Nothing matches “${search}”.` : 'Add your first image.'"
          />
        </template>
      </div>

      <div class="gallery-controls px-4">
        <PaginationControls
          v-if="meta"
          :current-page="meta.current_page"
          :last-page="meta.last_page"
          :disabled="pending"
          @change="changePage"
        />
      </div>
    </div>

    <BaseModal v-model:open="addOpen" title="Add Gallery Image" size="lg">
      <FileInput
        v-model="image"
        label="Image"
        accept="image/*"
        hint="1000px by 800px"
      />

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="addOpen = false">
          Cancel
        </button>
        <button
          type="button"
          class="btn btn-primary"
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
        class="gallery-preview"
        :src="current.img_url"
        :alt="current.name"
      >

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="viewOpen = false">
          Cancel
        </button>
        <button type="button" class="btn btn-primary" @click="removeImage">
          Delete
        </button>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.gallery {
  width: 80.5vw;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 0;
}

.gallery-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 98%;
  min-height: 80vh;
  background-color: #ffffff;
}

.gallery-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-bottom: 3px #11111155 solid;
}

.new-btn {
  width: 100px;
}

.new-btn:hover {
  font-weight: bold;
}

.gallery-cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  flex: 1;
}

.gallery-card {
  position: relative;
  width: calc(25% - 1rem);
  min-width: 160px;
  border: 0;
  padding: 0;
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.1), 0 6px 20px 0 rgba(0, 0, 0, 0.1);
  transition: 0.1s ease-in-out;
  cursor: pointer;
  line-height: 0;
}

.gallery-card:hover {
  transform: scale(1.02);
}

.gallery-card img {
  width: 100%;
  height: 160px;
  object-fit: cover;
}

.gimg-name {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 2;
  background: white;
  color: #111111;
  padding: 6px 18px;
  font-size: 0.75rem;
}

.gallery-controls {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}

.gallery-preview {
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
}

@media (max-width: 1024px) {
  .gallery {
    width: 92vw;
  }

  .gallery-card {
    width: calc(33% - 1rem);
  }
}

@media (max-width: 760px) {
  .gallery-menu {
    flex-wrap: wrap;
  }

  .gallery-card {
    width: calc(50% - 1rem);
  }
}
</style>
