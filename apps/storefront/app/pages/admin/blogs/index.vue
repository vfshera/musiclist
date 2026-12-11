<script setup lang="ts">
import type {
  BlogAdmin,
  BlogFormPayload,
  Category,
  Paginated,
} from "#shared/types";

definePageMeta({
  name: "adminBlogs",
  layout: "admin",
  middleware: "auth",
});

useSeo("Admin Blogs");

const router = useRouter();
const toast = useToast();
const { confirm } = useConfirm();

const page = ref(1);

const { data, pending, refresh } = await useFetch<Paginated<BlogAdmin>>(
  "/api/admin/blogs",
  {
    key: "admin-blogs",
    query: { page },
    watch: [page],
  },
);

const { data: categories, refresh: refreshCategories } = await useFetch<
  Category[]
>("/api/admin/categories", { key: "admin-categories" });

const blogs = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);
const categoryList = computed(() => categories.value ?? []);

const search = ref("");
const searchableBlogs = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return blogs.value;

  return blogs.value.filter(blog => blog.title.toLowerCase().includes(term));
});

const addOpen = ref(false);
const categoryOpen = ref(false);
const submitting = ref(false);
const newCategory = ref("");

function changePage(next: number) {
  page.value = next;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewBlog(blog: BlogAdmin) {
  router.push(`/admin/blogs/${blog.id}/${slugify(blog.title)}`);
}

async function createNew(payload: BlogFormPayload) {
  submitting.value = true;

  try {
    const message = await createBlog(payload);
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

async function addCategory() {
  if (!newCategory.value.trim()) {
    toast.error("Enter A Category Name!");
    return;
  }

  try {
    const message = await createCategory(newCategory.value);
    toast.success(message);
    newCategory.value = "";
    await refreshCategories();
  }
  catch {
    toast.error("Category Not Added!");
  }
}

async function removeCategory(id: number) {
  const confirmed = await confirm({
    title: "Delete Category?",
    text: "Blogs using it keep their current category.",
    confirmText: "Yes, delete it!",
  });

  if (!confirmed) return;

  try {
    const message = await deleteCategory(id);
    toast.success(message);
    await refreshCategories();
  }
  catch {
    toast.error("Category Not Deleted!");
  }
}

const defaultCategories = [
  "Entertainment",
  "Music",
  "Educational",
  "Self Help",
  "Psychology",
];

async function restoreCategories() {
  try {
    const existing = new Set(
      categoryList.value.map(category => category.name.toUpperCase()),
    );

    for (const name of defaultCategories) {
      if (existing.has(name.toUpperCase())) continue;
      await createCategory(name);
    }

    toast.success("Categories Have Been Reset!");
    await refreshCategories();
  }
  catch {
    toast.error("Category Failed To Reset!");
  }
}
</script>

<template>
  <div class="flex w-full justify-center py-4">
    <div class="flex min-h-[80vh] w-[98%] flex-col rounded-[10px] bg-white">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3">
        <h3 class="mb-2 text-[1.75rem] font-medium leading-tight">
          Blogs
        </h3>
        <SearchInput
          v-model="search"
          placeholder="Search Blog ..."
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
            aria-label="Manage categories"
            @click="categoryOpen = true"
          >
            <Icon
              name="lucide:tag"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div class="grid flex-1 grid-cols-2 gap-4 px-3 pt-3 md:grid-cols-3 xl:grid-cols-5">
        <LoadingSkeleton
          v-if="pending"
          :rows="4"
        />

        <template v-else>
          <button
            v-for="blog in searchableBlogs"
            :key="blog.id"
            type="button"
            class="relative cursor-pointer overflow-hidden rounded-[10px] border-0 bg-white p-0 pb-8 shadow-[0_4px_8px_0_rgba(0,0,0,0.1),0_6px_20px_0_rgba(0,0,0,0.1)] transition-transform duration-100 hover:scale-[1.02] hover:border-2 hover:border-[#007bff33] hover:shadow-[0_4px_10px_0_#007bff45,0_6px_22px_0_#007bff45]"
            @click="viewBlog(blog)"
          >
            <img
              class="block h-[140px] w-full object-cover"
              :src="blog.image"
              :alt="blog.title"
            >
            <div class="px-1 pt-2 text-center text-[13px]">
              {{ blog.title.length > 45 ? `${blog.title.slice(0, 45)}...` : blog.title }}
            </div>
            <span class="absolute bottom-[0.4rem] left-1/2 -translate-x-1/2 text-[0.65rem] tracking-[1px] text-[#868686] uppercase">{{ blog.category }}</span>
          </button>

          <EmptyState
            v-if="!searchableBlogs.length"
            title="No blogs found"
            :message="search ? `Nothing matches “${search}”.` : 'Write your first blog.'"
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
      v-model:open="categoryOpen"
      title="Categories"
    >
      <div class="mb-3 flex items-center gap-2">
        <label
          for="new-category"
          class="sr-only"
        >New category</label>
        <input
          id="new-category"
          v-model="newCategory"
          type="text"
          class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
          placeholder="Enter Category Name..."
          @keydown.enter.prevent="addCategory"
        >
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent text-[1.4rem]"
          aria-label="Add category"
          @click="addCategory"
        >
          &check;
        </button>
      </div>

      <div
        v-for="category in categoryList"
        :key="category.id"
        class="mb-2 flex items-center justify-between"
      >
        <span>{{ category.name }}</span>
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent text-red-600"
          :aria-label="`Delete ${category.name}`"
          @click="removeCategory(category.id)"
        >
          <Icon
            name="lucide:trash-2"
            aria-hidden="true"
          />
        </button>
      </div>

      <button
        v-if="!categoryList.length"
        type="button"
        class="mt-2 cursor-pointer rounded-[20px] border-0 bg-[#111] px-4 py-[0.4rem] text-white"
        @click="restoreCategories"
      >
        RESTORE CATEGORIES
      </button>
    </BaseModal>

    <BaseModal
      v-model:open="addOpen"
      title="Add Blog"
      size="lg"
    >
      <BlogForm
        :categories="categoryList"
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
      </BlogForm>
    </BaseModal>
  </div>
</template>
