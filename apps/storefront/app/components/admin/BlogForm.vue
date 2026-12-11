<script setup lang="ts">
import type { BlogAdmin, BlogFormPayload, Category } from "#shared/types";

const props = withDefaults(
  defineProps<{
    blog?: BlogAdmin | null;
    categories?: Category[];
    submitting?: boolean;
  }>(),
  {
    blog: null,
    categories: () => [],
    submitting: false,
  },
);

const emit = defineEmits<{ submit: [payload: BlogFormPayload] }>();

const toast = useToast();

const title = ref("");
const category = ref("");
const reflink = ref("");
const content = ref("");
const image = ref<File | null>(null);

const existingImage = computed(() => props.blog?.image ?? "");
const characterCount = computed(() =>
  content.value.replace(/<[^>]*>/g, "").length,
);

watch(
  () => props.blog,
  (blog) => {
    if (!blog) return;
    title.value = blog.title;
    category.value = blog.category;
    reflink.value = blog.reflink;
    content.value = blog.content;
    image.value = null;
  },
  { immediate: true },
);

function submit() {
  if (!title.value || !category.value || !content.value) {
    toast.error("Ensure All Fields Are Filled!");
    return;
  }

  if (!image.value && !existingImage.value) {
    toast.error("Choose A Blog Image!");
    return;
  }

  emit("submit", {
    title: title.value,
    category: category.value,
    reflink: reflink.value,
    content: content.value,
    image: image.value,
  });
}
</script>

<template>
  <form
    class="p-1"
    @submit.prevent="submit"
  >
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <FileInput
          v-model="image"
          label="Choose Image"
          accept="image/*"
          :current-url="existingImage"
          hint="6000px by 4000px"
        />

        <div class="mb-4">
          <label
            for="blog-category"
            class="mb-1 block text-sm font-medium text-body"
          >Category</label>
          <select
            id="blog-category"
            v-model="category"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            required
          >
            <option
              value=""
              disabled
            >
              Choose Category
            </option>
            <option
              v-for="option in categories"
              :key="option.id"
              :value="option.name.toUpperCase()"
            >
              {{ option.name.toUpperCase() }}
            </option>
          </select>
        </div>
      </div>

      <div>
        <div class="mb-4">
          <label
            for="blog-title"
            class="mb-1 block text-sm font-medium text-body"
          >Blog Title</label>
          <input
            id="blog-title"
            v-model="title"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Blog title goes here ...."
          >
        </div>

        <div class="mb-4">
          <label
            for="blog-link"
            class="mb-1 block text-sm font-medium text-body"
          >
            Link <Icon
              name="lucide:link"
              class="inline h-4 w-4"
              aria-hidden="true"
            />
            <span class="ml-1 rounded bg-[#e8f4fd] px-1.5 py-0.5 text-[11px] text-[#31708f]">(optional)</span>
          </label>
          <input
            id="blog-link"
            v-model="reflink"
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Link to more resources eg Fb link, Youtube etc ...."
          >
        </div>
      </div>
    </div>

    <div class="mt-4">
      <RichTextEditor v-model="content" />
      <div class="mt-1.5 flex items-center justify-center text-[0.8rem] text-[#777]">
        <span>{{ characterCount }} / 982 Characters</span>
      </div>
    </div>

    <div class="mt-4 flex justify-end gap-2">
      <slot
        name="actions"
        :submitting="submitting"
      />
    </div>
  </form>
</template>
