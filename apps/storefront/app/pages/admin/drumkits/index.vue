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
  <div class="flex w-full justify-center py-4">
    <div class="flex min-h-[80vh] w-[98%] flex-col rounded-[10px] bg-white">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3">
        <h3 class="mb-2 text-[1.75rem] font-medium leading-tight">
          Drumkits
        </h3>
        <SearchInput
          v-model="search"
          placeholder="Search Drumkit ..."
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

      <div class="grid flex-1 grid-cols-2 gap-4 px-3 pt-3 md:grid-cols-3 xl:grid-cols-4">
        <LoadingSkeleton
          v-if="pending"
          :rows="4"
        />

        <template v-else>
          <button
            v-for="kit in searchableDrumkits"
            :key="kit.id"
            type="button"
            class="relative cursor-pointer overflow-hidden rounded-[10px] border-0 bg-white p-0 pb-6 shadow-[0_4px_8px_0_rgba(0,0,0,0.1),0_6px_20px_0_rgba(0,0,0,0.1)] transition-transform duration-100 hover:scale-[1.02] hover:shadow-[0_4px_10px_0_#007bff45,0_6px_22px_0_#007bff45]"
            @click="viewDrumkit(kit)"
          >
            <img
              class="block h-[160px] w-full object-cover"
              :src="kit.image"
              :alt="kit.title"
            >
            <div class="px-1 pt-2 text-center text-[13px]">
              {{ kit.title }}
            </div>
            <span
              class="absolute top-2 right-2 rounded-md px-2 py-[0.15rem] text-xs text-white"
              :class="kit.isFree ? 'bg-[mediumseagreen]' : 'bg-[#111]'"
            >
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
      title="Add Drumkit"
      size="lg"
    >
      <DrumkitForm
        :submitting="submitting"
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
      </DrumkitForm>
    </BaseModal>
  </div>
</template>
