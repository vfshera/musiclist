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
  <article
    class="group relative m-2 h-[300px] w-[90%] cursor-pointer overflow-hidden rounded-xl bg-white shadow-[0_13px_10px_-7px_rgba(0,0,0,0.1)] transition duration-300 hover:scale-105 hover:shadow-[0_30px_18px_-8px_rgba(0,0,0,0.1)] min-[524px]:w-[44%] md:w-[28%] bs-lg:w-[20%]"
    @click="emit('view', blog)"
  >
    <div class="absolute top-0 z-[2] w-full p-4 opacity-0 transition-opacity group-hover:opacity-100">
      <svg
        class="w-[18px]"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fill="#000000"
          d="M12.1,18.55L12,18.65L11.89,18.55C7.14,14.24 4,11.39 4,8.5C4,6.5 5.5,5 7.5,5C9.04,5 10.54,6 11.07,7.36H12.93C13.46,6 14.96,5 16.5,5C18.5,5 20,6.5 20,8.5C20,11.39 16.86,14.24 12.1,18.55M16.5,3C14.76,3 13.09,3.81 12,5.08C10.91,3.81 9.24,3 7.5,3C4.42,3 2,5.41 2,8.5C2,12.27 5.4,15.36 10.55,20.03L12,21.35L13.45,20.03C18.6,15.36 22,12.27 22,8.5C22,5.41 19.58,3 16.5,3Z"
        />
      </svg>
      <div class="float-right flex items-center">
        <svg
          class="w-[15px] fill-[#ad7d52]"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z"
          />
        </svg>
        <span class="ml-[5px] text-[12px] text-[#ad7d52]">{{ formatDate(blog.created_at) }}</span>
      </div>
    </div>

    <div
      class="invisible h-[125px] w-full rounded-t-xl bg-cover bg-center"
      :style="{ backgroundImage: `url(${blog.image})` }"
    />
    <div
      class="absolute top-0 h-full w-full rounded-t-xl bg-cover bg-center transition-all duration-200 ease-out group-hover:opacity-90"
      :style="{ backgroundImage: `url(${blog.image})` }"
    />

    <div class="absolute bottom-0 z-[3] w-full bg-[#ffffffdd] px-4 py-2.5 group-hover:relative group-hover:bg-transparent">
      <span class="font-sans text-[13px] font-medium tracking-[2px] text-[#868686] uppercase">{{ category }}</span>
      <h3 class="m-0 font-display text-base text-body">
        {{ title }}
      </h3>
    </div>
  </article>
</template>
