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
  <div class="mt-[60px] mb-20 flex min-h-[83vh] w-full items-start justify-center py-4 max-[761px]:mt-[56px]">
    <div class="flex min-h-[80vh] w-3/4 flex-col rounded-[10px] bg-white max-[1024px]:w-[92%] max-[761px]:w-[96%]">
      <div class="flex items-center justify-between gap-4 border-b-[3px] border-[#11111155] px-3 py-3 max-[761px]:flex-col max-[761px]:items-stretch">
        <h3 class="m-0 text-[1.75rem] font-medium">Blogs</h3>
        <SearchInput v-model="search" placeholder="Search Blog ..." />
      </div>

      <div class="flex flex-1 flex-wrap justify-between px-3 pt-3">
        <div v-if="pending" class="flex w-full justify-center p-12">
          <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-accent border-y-transparent" aria-label="Loading" />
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
                ? `Nothing matches &quot;${search}&quot;.`
                : 'There are no blog posts yet.'
            "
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
  </div>
</template>
