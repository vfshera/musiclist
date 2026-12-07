<script setup lang="ts">
import type { Blog } from "#shared/types";

definePageMeta({
  name: "blogPost",
  layout: "default",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const router = useRouter();

const id = computed(() => Number(route.params.id));

const { data: post, pending, error } = await useFetch<Blog>(
  () => `/api/blogs/${id.value}`,
  { key: "blog-post", watch: [id] },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage ?? "Blog post not found",
  });
}

const shareOpen = ref(false);

const excerpt = computed(() =>
  (post.value?.content ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160),
);

useSeoMeta({
  title: () => `${post.value?.title ?? "Blog"} - Musiclist`,
  description: () => excerpt.value,
  ogImage: () => post.value?.image,
});
</script>

<template>
  <div class="mx-auto mt-[70px] flex min-h-screen w-full max-w-[81.4vw] flex-col rounded-[15px] px-[15px] shadow-[0_0_10px_-10px_#111111] max-[900px]:max-w-full">
    <div v-if="pending" class="flex justify-center p-16">
      <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-accent border-y-transparent" aria-label="Loading" />
    </div>

    <EmptyState
      v-else-if="!post"
      title="Blog post not found"
      message="It may have been removed."
    >
      <NuxtLink to="/blog-posts" class="inline-block rounded bg-[#007bff] px-4 py-2 text-white no-underline hover:bg-[#0069d9]">
        Browse blog posts
      </NuxtLink>
    </EmptyState>

    <template v-else>
      <div
        class="flex h-[35vh] w-full flex-col justify-between rounded-t-[15px] bg-cover bg-center"
        :style="{ backgroundImage: `url(${post.image})` }"
      >
        <div class="mx-[15px] mt-5 flex justify-between">
          <button
            class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#111111cc] text-white transition duration-300 hover:scale-110 hover:bg-[#cccccc99] hover:text-[#111111]"
            aria-label="Go back"
            @click="router.back()"
          >
            <Icon name="lucide:arrow-left" aria-hidden="true" />
          </button>

          <div class="flex gap-2">
            <button
              class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[#007bff] text-white transition duration-300 hover:scale-110 hover:bg-[#ffffff99] hover:text-[#007bff]"
              aria-label="Share blog post"
              @click="shareOpen = true"
            >
              <Icon name="lucide:share-2" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h3 class="m-0 rounded-b-[15px] bg-[linear-gradient(0deg,#11111156,transparent)] p-[15px] text-[1.75rem] font-bold text-white">{{ post.title }}</h3>
      </div>

      <div class="flex min-h-[50vh] flex-col rounded-b-[15px] bg-[linear-gradient(0deg,#11111111,#ffffff77)] p-[15px]">
        <span v-if="post.reflink" class="inline-flex w-fit items-center rounded-full bg-[#f8f9fa] px-3 py-1 text-sm">
          <a :href="post.reflink" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[#333] no-underline hover:underline">
            {{
              post.reflink.length > 30
                ? `${post.reflink.slice(0, 30)}........`
                : post.reflink
            }}
            <Icon name="lucide:globe" aria-hidden="true" />
          </a>
        </span>

        <div class="blog-body mt-[15px] min-h-[42vh] rounded-[15px] bg-white p-[15px] text-black text-sm" v-html="post.content" />
      </div>

      <ShareModal
        v-model:open="shareOpen"
        :title="post.title"
        :summary="excerpt"
        :image="post.image"
        shared="Blog"
      />
    </template>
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
