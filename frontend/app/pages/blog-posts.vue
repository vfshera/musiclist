<script setup lang="ts">
import type { Blog, Paginated } from "#shared/types";

definePageMeta({
  name: "frontBlogs",
  layout: "default",
});

useSeo("Blogs");

const route = useRoute();
const router = useRouter();

const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
});

const { data, pending, error } = await useFetch<Paginated<Blog>>(
  "/api/blogs",
  {
    key: "front-blogs",
    query: { page },
    watch: [page],
  },
);

const blogs = computed(() => data.value?.data ?? []);
const meta = computed(() => data.value?.meta);

const search = ref("");
const searchableBlogs = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return blogs.value;

  return blogs.value.filter(blog =>
    blog.title.toLowerCase().includes(term),
  );
});

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function viewBlog(blog: Blog) {
  router.push(`/blogpost/${blog.id}/${slugify(blog.title)}`);
}
</script>

<template>
  <div class="frontblogs mb-3">
    <div class="frontblogs-container">
      <div class="blog-menu px-3 py-3">
        <h3>Blogs</h3>
        <SearchInput v-model="search" placeholder="Search Blog ..." />
      </div>

      <div class="blog-cards px-3 pt-3">
        <div v-if="pending" class="page-loading">
          <div class="lds-dual-ring" />
        </div>

        <EmptyState
          v-else-if="error"
          title="Could not load blogs"
          message="Please try again."
        />

        <template v-else>
          <BlogCard
            v-for="blog in searchableBlogs"
            :key="blog.id"
            :blog="blog"
            @view="viewBlog"
          />

          <EmptyState
            v-if="!searchableBlogs.length"
            title="No blogs found"
            :message="
              search
                ? `Nothing matches “${search}”.`
                : 'There are no blog posts yet.'
            "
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
  </div>
</template>

<style scoped>
.frontblogs {
  margin-top: 60px;
  margin-bottom: 80px;
  width: 99.5vw;
  min-height: 83vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 1rem 0;
}

.frontblogs-container {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  width: 75%;
  min-height: 80vh;
  background-color: #ffffff;
  box-shadow: #11111122;
}

.blog-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-bottom: 3px #11111155 solid;
}

.blog-menu h3 {
  margin: 0;
}

.blog-cards {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  flex: 1;
}

.blog-controls {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}

.page-loading {
  display: flex;
  justify-content: center;
  padding: 3rem;
  width: 100%;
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
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

@media (max-width: 1024px) {
  .frontblogs-container {
    width: 92%;
  }
}

@media (max-width: 760px) {
  .frontblogs {
    margin-top: 56px;
  }

  .frontblogs-container {
    width: 96%;
  }

  .blog-menu {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
