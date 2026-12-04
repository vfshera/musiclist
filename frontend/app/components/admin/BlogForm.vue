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
  <form class="blog-form" @submit.prevent="submit">
    <div class="row">
      <div class="col-md-5">
        <FileInput
          v-model="image"
          label="Choose Image"
          accept="image/*"
          :current-url="existingImage"
          hint="6000px by 4000px"
        />

        <div class="form-group">
          <label for="blog-category">Category</label>
          <select
            id="blog-category"
            v-model="category"
            class="form-control"
            required
          >
            <option value="" disabled>Choose Category</option>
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

      <div class="col-md-7">
        <div class="form-group">
          <label for="blog-title">Blog Title</label>
          <input
            id="blog-title"
            v-model="title"
            required
            type="text"
            class="form-control"
            placeholder="Blog title goes here ...."
          >
        </div>

        <div class="form-group">
          <label for="blog-link">
            Link <i class="ti-link" aria-hidden="true" />
            <span class="badge badge-info">(optional)</span>
          </label>
          <input
            id="blog-link"
            v-model="reflink"
            type="text"
            class="form-control"
            placeholder="Link to more resources eg Fb link, Youtube etc ...."
          >
        </div>
      </div>
    </div>

    <div class="blog-content">
      <RichTextEditor v-model="content" />
      <div class="typing-progress">
        <span>{{ characterCount }} / 982 Characters</span>
      </div>
    </div>

    <div class="blog-form__actions">
      <slot name="actions" :submitting="submitting" />
    </div>
  </form>
</template>

<style scoped>
.blog-form {
  padding: 0.25rem;
}

.blog-content {
  margin-top: 1rem;
}

.typing-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 0.35rem;
  color: #777;
  font-size: 0.8rem;
}

.blog-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
