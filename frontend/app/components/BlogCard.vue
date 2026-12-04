<script setup lang="ts">
import type { Blog } from "#shared/types";

const props = defineProps<{ blog: Blog }>();

const emit = defineEmits<{ view: [blog: Blog] }>();

const title = computed(() =>
  props.blog.title.length > 45
    ? `${props.blog.title.slice(0, 45)}...`
    : props.blog.title,
);

const category = computed(() =>
  props.blog.category.length > 15
    ? `${props.blog.category.slice(0, 15)}...`
    : props.blog.category,
);

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
</script>

<template>
  <article class="blog-card" @click="emit('view', blog)">
    <div class="blog-card__hover">
      <svg class="blog-card__like" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#000000"
          d="M12.1,18.55L12,18.65L11.89,18.55C7.14,14.24 4,11.39 4,8.5C4,6.5 5.5,5 7.5,5C9.04,5 10.54,6 11.07,7.36H12.93C13.46,6 14.96,5 16.5,5C18.5,5 20,6.5 20,8.5C20,11.39 16.86,14.24 12.1,18.55M16.5,3C14.76,3 13.09,3.81 12,5.08C10.91,3.81 9.24,3 7.5,3C4.42,3 2,5.41 2,8.5C2,12.27 5.4,15.36 10.55,20.03L12,21.35L13.45,20.03C18.6,15.36 22,12.27 22,8.5C22,5.41 19.58,3 16.5,3Z"
        />
      </svg>
      <div class="blog-card__clock-info">
        <svg class="blog-card__clock" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z"
          />
        </svg>
        <span class="blog-card__time">{{ formatDate(blog.created_at) }}</span>
      </div>
    </div>

    <div class="blog-card__image" :style="{ backgroundImage: `url(${blog.image})` }" />
    <div class="blog-card__image-hover" :style="{ backgroundImage: `url(${blog.image})` }" />

    <div class="blog-card__info">
      <span class="blog-card__category">{{ category }}</span>
      <h3 class="blog-card__title">{{ title }}</h3>
    </div>
  </article>
</template>

<style scoped>
.blog-card {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0, 1);
  background-color: #fff;
  width: 20%;
  position: relative;
  margin: 8px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 13px 10px -7px rgba(0, 0, 0, 0.1);
  height: 300px;
  cursor: pointer;
}

.blog-card:hover {
  box-shadow: 0 30px 18px -8px rgba(0, 0, 0, 0.1);
  transform: scale(1.05, 1.05);
}

.blog-card__hover {
  position: absolute;
  padding: 16px;
  width: 100%;
  opacity: 0;
  top: 0;
  z-index: 2;
}

.blog-card:hover .blog-card__hover {
  opacity: 1;
}

.blog-card__like {
  width: 18px;
}

.blog-card__clock-info {
  float: right;
  display: flex;
  align-items: center;
}

.blog-card__clock {
  width: 15px;
  fill: #ad7d52;
}

.blog-card__time {
  font-size: 12px;
  color: #ad7d52;
  margin-left: 5px;
}

.blog-card__image {
  visibility: hidden;
  background-size: cover;
  background-position: center;
  width: 100%;
  height: 125px;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}

.blog-card__image-hover {
  transition: 0.2s all ease-out;
  background-size: cover;
  background-position: center;
  width: 100%;
  position: absolute;
  height: 100%;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  top: 0;
}

.blog-card:hover .blog-card__image-hover {
  height: 100%;
  opacity: 0.9;
}

.blog-card__info {
  z-index: 3;
  position: absolute;
  bottom: 0;
  background-color: #ffffffdd;
  width: 100%;
  padding: 10px 16px;
}

.blog-card:hover .blog-card__info {
  background-color: transparent;
  position: relative;
}

.blog-card__category {
  font-family: 'Raleway', sans-serif;
  text-transform: uppercase;
  font-size: 13px;
  letter-spacing: 2px;
  font-weight: 500;
  color: #868686;
}

.blog-card__title {
  font-family: 'Roboto Slab', serif;
  font-size: 1rem;
  margin: 0;
}

@media (max-width: 1024px) {
  .blog-card {
    width: 28%;
  }
}

@media (max-width: 760px) {
  .blog-card {
    width: 44%;
  }
}

@media (max-width: 523px) {
  .blog-card {
    width: 90%;
  }
}
</style>
