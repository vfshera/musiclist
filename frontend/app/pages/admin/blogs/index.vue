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
  <div class="blogs">
    <div class="blogs-container">
      <div class="blog-menu px-3 py-3">
        <h3>Blogs</h3>
        <SearchInput v-model="search" placeholder="Search Blog ..." />
        <div class="btns">
          <button
            class="btn btn-primary rounded-pill new-btn"
            @click="addOpen = true"
          >
            <span class="ti-pencil-alt mr-2" />NEW
          </button>
          <button
            class="btn btn-success rounded-pill price-btn"
            aria-label="Manage categories"
            @click="categoryOpen = true"
          >
            <span class="ti-tag" />
          </button>
        </div>
      </div>

      <div class="blog-cards px-3 pt-3">
        <LoadingSkeleton v-if="pending" :rows="4" />

        <template v-else>
          <button
            v-for="blog in searchableBlogs"
            :key="blog.id"
            type="button"
            class="blog-card mx-1 mb-3"
            @click="viewBlog(blog)"
          >
            <img :src="blog.image" :alt="blog.title">
            <div class="caption px-1">
              {{ blog.title.length > 45 ? `${blog.title.slice(0, 45)}...` : blog.title }}
            </div>
            <span class="blog-category">{{ blog.category }}</span>
          </button>

          <EmptyState
            v-if="!searchableBlogs.length"
            title="No blogs found"
            :message="search ? `Nothing matches “${search}”.` : 'Write your first blog.'"
          />
        </template>
      </div>

      <div class="blog-controls px-4">
        <PaginationControls
          v-if="meta"
          :current-page="meta.current_page"
          :last-page="meta.last_page"
          :disabled="pending"
          @change="changePage"
        />
      </div>
    </div>

    <BaseModal v-model:open="categoryOpen" title="Categories">
      <div class="category-add mb-3">
        <label for="new-category" class="sr-only">New category</label>
        <input
          id="new-category"
          v-model="newCategory"
          type="text"
          class="form-control"
          placeholder="Enter Category Name..."
          @keydown.enter.prevent="addCategory"
        >
        <button
          type="button"
          class="category-check"
          aria-label="Add category"
          @click="addCategory"
        >
          &check;
        </button>
      </div>

      <div
        v-for="category in categoryList"
        :key="category.id"
        class="category-row mb-2"
      >
        <span class="name">{{ category.name }}</span>
        <button
          type="button"
          class="category-delete"
          :aria-label="`Delete ${category.name}`"
          @click="removeCategory(category.id)"
        >
          <i class="fa fa-trash" aria-hidden="true" />
        </button>
      </div>

      <button
        v-if="!categoryList.length"
        type="button"
        class="btn-restore-cat"
        @click="restoreCategories"
      >
        RESTORE CATEGORIES
      </button>
    </BaseModal>

    <BaseModal v-model:open="addOpen" title="Add Blog" size="lg">
      <BlogForm
        :categories="categoryList"
        :submitting="submitting"
        @submit="createNew"
      >
        <template #actions="{ submitting: busy }">
          <button type="button" class="btn btn-secondary" @click="addOpen = false">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="busy">
            {{ busy ? 'Posting...' : 'Post' }}
          </button>
        </template>
      </BlogForm>
    </BaseModal>
  </div>
</template>

<style scoped>
.blogs {
  width: 80.5vw;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 0;
}

.blogs-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 98%;
  min-height: 80vh;
  background-color: #ffffff;
}

.blog-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-bottom: 3px #11111155 solid;
}

.btns {
  display: flex;
  gap: 0.5rem;
}

.new-btn {
  width: 100px;
}

.new-btn:hover {
  font-weight: bold;
}

.price-btn {
  width: 40px;
}

.blog-cards {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  flex: 1;
}

.blog-card {
  position: relative;
  width: calc(20% - 1rem);
  min-width: 160px;
  border: 0;
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.1), 0 6px 20px 0 rgba(0, 0, 0, 0.1);
  transition: 0.1s ease-in-out;
  cursor: pointer;
  padding: 0 0 2rem;
}

.blog-card:hover {
  transform: scale(1.02);
  border: 2px #007bff33 solid;
  box-shadow: 0 4px 10px 0 #007bff45, 0 6px 22px 0 #007bff45;
}

.blog-card img {
  width: 100%;
  height: 140px;
  object-fit: cover;
  display: block;
}

.caption {
  font-size: 13px;
  text-align: center;
  padding-top: 0.5rem;
}

.blog-category {
  position: absolute;
  bottom: 0.4rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.65rem;
  letter-spacing: 1px;
  color: #868686;
  text-transform: uppercase;
}

.blog-controls {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}

.category-add {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.category-check {
  border: 0;
  background: transparent;
  font-size: 1.4rem;
  cursor: pointer;
}

.category-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.category-delete {
  border: 0;
  background: transparent;
  color: red;
  cursor: pointer;
}

.btn-restore-cat {
  border: 0;
  background: #111;
  color: #fff;
  border-radius: 20px;
  padding: 0.4rem 1rem;
  margin-top: 0.5rem;
}

@media (max-width: 1024px) {
  .blogs {
    width: 92vw;
  }

  .blog-card {
    width: calc(28% - 1rem);
  }
}

@media (max-width: 760px) {
  .blog-menu {
    flex-wrap: wrap;
  }

  .blog-card {
    width: calc(44% - 1rem);
  }
}
</style>
