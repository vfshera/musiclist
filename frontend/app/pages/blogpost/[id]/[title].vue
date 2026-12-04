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
  <div class="blog-post container">
    <div v-if="pending" class="page-loading">
      <div class="lds-dual-ring" />
    </div>

    <EmptyState
      v-else-if="!post"
      title="Blog post not found"
      message="It may have been removed."
    >
      <NuxtLink to="/blog-posts" class="btn btn-primary">
        Browse blog posts
      </NuxtLink>
    </EmptyState>

    <template v-else>
      <div
        class="blog-header"
        :style="{ backgroundImage: `url(${post.image})` }"
      >
        <div class="blog-actions">
          <button
            class="back-btn"
            aria-label="Go back"
            @click="router.back()"
          >
            <i class="ti-arrow-left" aria-hidden="true" />
          </button>

          <div class="updates">
            <button
              class="share-blog"
              aria-label="Share blog post"
              @click="shareOpen = true"
            >
              <i class="ti-sharethis" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h3 class="blog-title text-white">{{ post.title }}</h3>
      </div>

      <div class="blog-content">
        <span v-if="post.reflink" class="badge badge-light badge-pill">
          <a :href="post.reflink" target="_blank" rel="noopener noreferrer">
            {{
              post.reflink.length > 30
                ? `${post.reflink.slice(0, 30)}........`
                : post.reflink
            }}
            <i class="ti-world" aria-hidden="true" />
          </a>
        </span>

        <div class="blog-body" v-html="post.content" />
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
.page-loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.blog-post {
  margin-top: 70px;
  width: 81.4vw;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  border-radius: 15px;
  box-shadow: 0 0 10px -10px #111111;
}

.blog-header {
  height: 35vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  background-position: center;
  background-size: cover;
}

.blog-actions {
  margin-top: 20px;
  margin-left: 15px;
  margin-right: 15px;
  display: flex;
  justify-content: space-between;
}

.back-btn {
  width: 40px;
  height: 40px;
  border: 0;
  background-color: #111111cc;
  color: white;
  border-radius: 25px;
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

.share-blog {
  width: 40px;
  height: 40px;
  border: 0;
  background-color: #007bff;
  color: white;
  border-radius: 25px;
  transition: 0.4s ease-in-out;
}

.share-blog:hover {
  background-color: #ffffff99;
  color: #007bff;
  transform: scale(1.1);
}

.blog-title {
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
  border-bottom-left-radius: 15px;
  border-bottom-right-radius: 15px;
  background-image: linear-gradient(0deg, #11111111, #ffffff77);
}

.blog-body {
  margin-top: 15px;
  background-color: #ffffff;
  min-height: 42vh;
  border-radius: 15px;
  padding: 15px;
  color: black;
}

.blog-body :deep(img) {
  max-width: 100%;
  height: auto;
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

@media (max-width: 760px) {
  .blog-post {
    width: 94vw;
    margin-top: 56px;
  }

  .blog-header {
    height: 30vh;
  }
}
</style>
