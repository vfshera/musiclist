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
  <div class="blog-post p-4">
    <div v-if="pending" class="page-loading">
      <div class="lds-dual-ring" />
    </div>

    <EmptyState
      v-else-if="error || !blog"
      title="Blog not found"
      message="It may have been deleted."
    >
      <NuxtLink to="/admin/blogs" class="btn btn-primary">Back to blogs</NuxtLink>
    </EmptyState>

    <template v-else>
      <div
        class="blog-header"
        :style="{ backgroundImage: `url(${blog.image})` }"
      >
        <div class="blog-actions">
          <button class="back-btn" aria-label="Go back" @click="router.back()">
            <i class="ti-arrow-left" aria-hidden="true" />
          </button>
          <div class="updates">
            <button
              class="edit-blog"
              aria-label="Edit blog"
              @click="editOpen = true"
            >
              <i class="ti-pencil" aria-hidden="true" />
            </button>
            <button
              class="delete-blog"
              aria-label="Delete blog"
              @click="remove"
            >
              <i class="ti-trash" aria-hidden="true" />
            </button>
          </div>
        </div>
        <h3 class="title text-white">{{ blog.title }}</h3>
      </div>

      <div class="blog-content">
        <span class="badge badge-light badge-pill">
          <a :href="blog.reflink" target="_blank" rel="noopener noreferrer">
            {{
              blog.reflink.length > 30
                ? `${blog.reflink.slice(0, 30)}........`
                : blog.reflink
            }}
            <i class="ti-world" aria-hidden="true" />
          </a>
        </span>
        <div class="blog-body" v-html="blog.content" />
      </div>
    </template>

    <BaseModal v-model:open="editOpen" title="Edit Blog" size="lg">
      <BlogForm
        v-if="blog"
        :blog="blog"
        :categories="categories ?? []"
        :submitting="submitting"
        @submit="update"
      >
        <template #actions="{ submitting: busy }">
          <button type="button" class="btn btn-secondary" @click="editOpen = false">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="busy">
            {{ busy ? 'Posting...' : 'Update' }}
          </button>
        </template>
      </BlogForm>
    </BaseModal>
  </div>
</template>

<style scoped>
.page-loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.blog-post {
  width: 81.4vw;
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  border-radius: 15px;
}

.blog-header {
  height: 35vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-radius: 15px 15px 0 0;
  background-position: center;
  background-size: cover;
}

.blog-actions {
  margin: 20px 15px 0;
  display: flex;
  justify-content: space-between;
}

.back-btn {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 25px;
  background-color: #111111cc;
  color: white;
  transition: 0.4s ease-in-out;
}

.back-btn:hover {
  background-color: #cccccc99;
  color: #111111;
  transform: scale(1.1);
}

.updates {
  display: flex;
  gap: 0.5rem;
}

.edit-blog,
.delete-blog {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 25px;
  color: white;
  transition: 0.4s ease-in-out;
}

.edit-blog {
  background-color: #007bff;
}

.delete-blog {
  background-color: orangered;
}

.edit-blog:hover,
.delete-blog:hover {
  transform: scale(1.1);
}

.title {
  padding: 15px;
  background-image: linear-gradient(0deg, #11111156, transparent);
  margin: 0;
  border-radius: 0 0 15px 15px;
}

.blog-content {
  display: flex;
  flex-direction: column;
  padding: 15px;
  min-height: 50vh;
  background-image: linear-gradient(0deg, #11111111, #ffffff77);
  border-radius: 0 0 15px 15px;
}

.blog-body {
  margin-top: 15px;
  background-color: #ffffff;
  min-height: 42vh;
  border-radius: 15px;
  padding: 15px;
  color: black;
}

.lds-dual-ring {
  display: inline-block;
  width: 80px;
  height: 80px;
}

.lds-dual-ring::after {
  content: ' ';
  display: block;
  width: 64px;
  height: 64px;
  margin: 8px;
  border-radius: 50%;
  border: 6px solid orangered;
  border-color: orangered transparent orangered transparent;
  animation: lds-dual-ring 1.2s linear infinite;
}

@keyframes lds-dual-ring {
  100% {
    transform: rotate(360deg);
  }
}
</style>
