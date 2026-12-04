<script setup lang="ts">
import type {
  DrumkitAdmin,
  DrumkitFormPayload,
  Paginated,
} from "#shared/types";

definePageMeta({
  name: "adminDrumkits",
  layout: "admin",
  middleware: "auth",
});

useSeo("Admin Drumkits");

const router = useRouter();
const toast = useToast();

const page = ref(1);

const { data, pending, refresh } = await useFetch<Paginated<DrumkitAdmin>>(
  "/api/admin/drumkits",
  {
    key: "admin-drumkits",
    query: { page },
    watch: [page],
  },
);

const drumkits = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);

const search = ref("");
const searchableDrumkits = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return drumkits.value;

  return drumkits.value.filter(kit =>
    kit.title.toLowerCase().includes(term),
  );
});

const addOpen = ref(false);
const submitting = ref(false);

function changePage(next: number) {
  page.value = next;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewDrumkit(kit: DrumkitAdmin) {
  router.push(`/admin/drumkits/${kit.id}/${slugify(kit.title)}`);
}

async function createNew(payload: DrumkitFormPayload) {
  submitting.value = true;

  try {
    const message = await createDrumkit(payload);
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
</script>

<template>
  <div class="drumkits">
    <div class="drumkits-container">
      <div class="drumkit-menu px-3 py-3">
        <h3>Drumkits</h3>
        <SearchInput v-model="search" placeholder="Search Drumkit ..." />
        <button
          class="btn btn-primary rounded-pill new-btn"
          @click="addOpen = true"
        >
          <span class="ti-pencil-alt mr-2" />NEW
        </button>
      </div>

      <div class="drumkit-cards px-3 pt-3">
        <LoadingSkeleton v-if="pending" :rows="4" />

        <template v-else>
          <button
            v-for="kit in searchableDrumkits"
            :key="kit.id"
            type="button"
            class="drumkit-card mx-1 mb-3"
            @click="viewDrumkit(kit)"
          >
            <img :src="kit.image" :alt="kit.title">
            <div class="caption px-1">
              {{ kit.title }}
            </div>
            <span class="kit-price" :class="{ free: kit.isFree }">
              {{ kit.dprice }}
            </span>
          </button>

          <EmptyState
            v-if="!searchableDrumkits.length"
            title="No drumkits found"
            :message="search ? `Nothing matches “${search}”.` : 'Add your first drumkit.'"
          />
        </template>
      </div>

      <div class="drumkit-controls px-4">
        <PaginationControls
          v-if="meta"
          :current-page="meta.current_page"
          :last-page="meta.last_page"
          :disabled="pending"
          @change="changePage"
        />
      </div>
    </div>

    <BaseModal v-model:open="addOpen" title="Add Drumkit" size="lg">
      <DrumkitForm :submitting="submitting" @submit="createNew">
        <template #actions="{ submitting: busy }">
          <button type="button" class="btn btn-secondary" @click="addOpen = false">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="busy">
            {{ busy ? 'Posting...' : 'Post' }}
          </button>
        </template>
      </DrumkitForm>
    </BaseModal>
  </div>
</template>

<style scoped>
.drumkits {
  width: 80.5vw;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 0;
}

.drumkits-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 98%;
  min-height: 80vh;
  background-color: #ffffff;
}

.drumkit-menu {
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

.drumkit-cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  flex: 1;
}

.drumkit-card {
  position: relative;
  width: calc(25% - 1rem);
  min-width: 180px;
  border: 0;
  padding: 0 0 1.5rem;
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.1), 0 6px 20px 0 rgba(0, 0, 0, 0.1);
  transition: 0.1s ease-in-out;
  cursor: pointer;
}

.drumkit-card:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 10px 0 #007bff45, 0 6px 22px 0 #007bff45;
}

.drumkit-card img {
  width: 100%;
  height: 160px;
  object-fit: cover;
  display: block;
}

.caption {
  font-size: 13px;
  text-align: center;
  padding-top: 0.5rem;
}

.kit-price {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: #111;
  color: #fff;
  border-radius: 6px;
  padding: 0.15rem 0.5rem;
  font-size: 0.75rem;
}

.kit-price.free {
  background: mediumseagreen;
}

.drumkit-controls {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}

@media (max-width: 1024px) {
  .drumkits {
    width: 92vw;
  }

  .drumkit-card {
    width: calc(33% - 1rem);
  }
}

@media (max-width: 760px) {
  .drumkit-menu {
    flex-wrap: wrap;
  }

  .drumkit-card {
    width: calc(50% - 1rem);
  }
}
</style>
