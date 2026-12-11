<script setup lang="ts">
import type {
  BlogAdmin,
  BlogFormPayload,
  Category,
} from "#shared/types";

definePageMeta({
  name: "blog",
  layout: "admin",
  middleware: "auth",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { confirm } = useConfirm();

const id = computed(() => Number(route.params.id));

const { data: blog, pending, error, refresh } = await useFetch<BlogAdmin>(
  () => `/api/admin/blogs/${id.value}`,
  { key: "admin-blog", watch: [id] },
);

const { data: categories } = await useFetch<Category[]>(
  "/api/admin/categories",
  { key: "admin-categories" },
);

useSeoMeta({
  title: () => `${blog.value?.title ?? "Blog"} - Admin - Musiclist`,
});

const editOpen = ref(false);
const submitting = ref(false);

async function update(payload: BlogFormPayload) {
  if (!blog.value) return;
  submitting.value = true;

  try {
    const message = await updateBlog(blog.value.id, payload);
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
  if (!blog.value) return;

  const confirmed = await confirm({
    title: "Delete Blog?",
    text: "You won't be able to revert this!",
    confirmText: "Yes, delete it!",
  });

  if (!confirmed) return;

  try {
    const message = await deleteBlog(blog.value.id);
    toast.success(message);
    await navigateTo("/admin/blogs");
  }
  catch {
    toast.error("Delete Failed!");
  }
}
</script>

<template>
  <div class="flex w-full flex-col rounded-[15px] p-4">
    <div v-if="pending">
      <LoadingSpinner />
    </div>

    <EmptyState
      v-else-if="error || !blog"
      title="Blog not found"
      message="It may have been deleted."
    >
      <NuxtLink
        to="/admin/blogs"
        class="inline-flex cursor-pointer items-center rounded border-0 bg-[#007bff] px-4 py-2 text-white"
      >Back to blogs</NuxtLink>
    </EmptyState>

    <template v-else>
      <div
        class="flex h-[35vh] w-full flex-col justify-between rounded-t-[15px] bg-cover bg-center"
        :style="{ backgroundImage: `url(${blog.image})` }"
      >
        <div class="mx-[15px] mt-5 flex justify-between">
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
          <div class="flex gap-2">
            <button
              class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#007bff] text-white transition duration-300 hover:scale-110"
              aria-label="Edit blog"
              @click="editOpen = true"
            >
              <Icon
                name="lucide:pencil"
                aria-hidden="true"
              />
            </button>
            <button
              class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[orangered] text-white transition duration-300 hover:scale-110"
              aria-label="Delete blog"
              @click="remove"
            >
              <Icon
                name="lucide:trash-2"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
        <h3 class="m-0 rounded-b-[15px] bg-[linear-gradient(0deg,#11111156,transparent)] p-[15px] text-[1.75rem] font-medium text-white">
          {{ blog.title }}
        </h3>
      </div>

      <div class="flex min-h-[50vh] flex-col rounded-b-[15px] bg-[linear-gradient(0deg,#11111111,#ffffff77)] p-[15px]">
        <span class="inline-flex w-fit rounded-full bg-[#f8f9fa] px-3 py-1 text-sm">
          <a
            :href="blog.reflink"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-[#333]"
          >
            {{
              blog.reflink.length > 30
                ? `${blog.reflink.slice(0, 30)}........`
                : blog.reflink
            }}
            <Icon
              name="lucide:globe"
              aria-hidden="true"
            />
          </a>
        </span>
        <div
          class="blog-body mt-[15px] min-h-[42vh] rounded-[15px] bg-white p-[15px] text-black text-sm"
          v-html="blog.content"
        />
      </div>
    </template>

    <BaseModal
      v-model:open="editOpen"
      title="Edit Blog"
      size="lg"
    >
      <BlogForm
        v-if="blog"
        :blog="blog"
        :categories="categories ?? []"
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
      </BlogForm>
    </BaseModal>
  </div>
</template>

<style scoped>
/* scoped-exception: v-html blog prose */
.blog-body :deep(img) {
  max-width: 100%;
  height: auto;
}

.blog-body :deep(p) {
  margin: 0 0 1rem;
  line-height: 1.7;
}

.blog-body :deep(h1),
.blog-body :deep(h2),
.blog-body :deep(h3),
.blog-body :deep(h4) {
  margin: 1.25rem 0 0.75rem;
  line-height: 1.2;
  font-weight: 700;
}

.blog-body :deep(h1) {
  font-size: 2rem;
}

.blog-body :deep(h2) {
  font-size: 1.75rem;
}

.blog-body :deep(h3) {
  font-size: 1.5rem;
}

.blog-body :deep(h4) {
  font-size: 1.25rem;
}

.blog-body :deep(a) {
  color: var(--color-brand-blue);
  text-decoration: underline;
}

.blog-body :deep(ul),
.blog-body :deep(ol) {
  margin: 0 0 1rem;
  padding-left: 1.5rem;
}

.blog-body :deep(ul) {
  list-style: disc;
}

.blog-body :deep(ol) {
  list-style: decimal;
}

.blog-body :deep(li) {
  margin: 0.25rem 0;
  line-height: 1.7;
}

.blog-body :deep(blockquote) {
  margin: 0 0 1rem;
  padding-left: 1rem;
  border-left: 4px solid var(--color-accent);
  color: var(--color-ink-soft);
}

.blog-body :deep(pre) {
  overflow-x: auto;
  margin: 0 0 1rem;
  border-radius: 8px;
  background: var(--color-ink);
  padding: 1rem;
  color: #fff;
}
</style>
