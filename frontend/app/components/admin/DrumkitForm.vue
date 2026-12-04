<script setup lang="ts">
import type { DrumkitAdmin, DrumkitFormPayload } from "#shared/types";

const props = withDefaults(
  defineProps<{
    drumkit?: DrumkitAdmin | null;
    submitting?: boolean;
  }>(),
  {
    drumkit: null,
    submitting: false,
  },
);

const emit = defineEmits<{ submit: [payload: DrumkitFormPayload] }>();

const toast = useToast();

const title = ref("");
const type = ref("");
const about = ref("");
const price = ref(0);
const drumlink = ref("");
const image = ref<File | null>(null);
const sample = ref<File | null>(null);

const existingImage = computed(() => props.drumkit?.image ?? "");
const existingSample = computed(() => props.drumkit?.sample ?? "");

watch(
  () => props.drumkit,
  (drumkit) => {
    if (!drumkit) return;
    title.value = drumkit.title;
    type.value = drumkit.type;
    about.value = drumkit.about;
    price.value = drumkit.price;
    drumlink.value = drumkit.drumlink;
    image.value = null;
    sample.value = null;
  },
  { immediate: true },
);

const characterCount = computed(() => about.value.length);

function submit() {
  if (!title.value || !type.value || !about.value || !drumlink.value) {
    toast.error("Ensure All Fields Are Filled!");
    return;
  }

  if (!image.value && !existingImage.value) {
    toast.error("Choose A Drumkit Cover!");
    return;
  }

  if (!sample.value && !existingSample.value) {
    toast.error("Choose A Sample Audio!");
    return;
  }

  emit("submit", {
    title: title.value,
    type: type.value,
    about: about.value,
    price: Number(price.value) || 0,
    drumlink: drumlink.value,
    image: image.value,
    sample: sample.value,
  });
}
</script>

<template>
  <form class="drumkit-form" @submit.prevent="submit">
    <div class="row">
      <div class="col-md-6">
        <div class="form-group">
          <label for="kit-title">Drumkit Title</label>
          <input
            id="kit-title"
            v-model="title"
            required
            type="text"
            class="form-control"
            placeholder="Drumkit title goes here ...."
          >
        </div>

        <FileInput
          v-model="image"
          label="Drumkit Cover"
          accept="image/*"
          :current-url="existingImage"
          hint="1000px by 1500px"
        />

        <div class="form-group">
          <label for="kit-link">Drumkit Link</label>
          <input
            id="kit-link"
            v-model="drumlink"
            required
            type="url"
            class="form-control"
            placeholder="Kit Link goes here ...."
          >
        </div>
      </div>

      <div class="col-md-6">
        <div class="form-group">
          <label for="kit-type">Drumkit Type</label>
          <input
            id="kit-type"
            v-model="type"
            required
            type="text"
            class="form-control"
            placeholder="Kit type goes here ...."
          >
        </div>

        <FileInput
          v-model="sample"
          label="Sample Audio"
          accept="audio/*"
          :current-url="existingSample"
          hint="MUST be of type .mp3"
        />

        <div class="form-group">
          <label for="kit-price">Drumkit Price (0 = free)</label>
          <input
            id="kit-price"
            v-model.number="price"
            type="number"
            min="0"
            step="0.1"
            required
            class="form-control"
            placeholder="Enter Kit Price ..."
          >
        </div>
      </div>
    </div>

    <div class="drumkit-content">
      <RichTextEditor v-model="about" />
      <div class="typing-progress">
        <span>{{ characterCount }} / 982 Characters</span>
      </div>
    </div>

    <div class="drumkit-form__actions">
      <slot name="actions" :submitting="submitting" />
    </div>
  </form>
</template>

<style scoped>
.drumkit-form {
  padding: 0.25rem;
}

.drumkit-content {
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

.drumkit-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
