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
  <form
    class="p-1"
    @submit.prevent="submit"
  >
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <div class="mb-4">
          <label
            for="kit-title"
            class="mb-1 block text-sm font-medium text-body"
          >Drumkit Title</label>
          <input
            id="kit-title"
            v-model="title"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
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

        <div class="mb-4">
          <label
            for="kit-link"
            class="mb-1 block text-sm font-medium text-body"
          >Drumkit Link</label>
          <input
            id="kit-link"
            v-model="drumlink"
            required
            type="url"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Kit Link goes here ...."
          >
        </div>
      </div>

      <div>
        <div class="mb-4">
          <label
            for="kit-type"
            class="mb-1 block text-sm font-medium text-body"
          >Drumkit Type</label>
          <input
            id="kit-type"
            v-model="type"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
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

        <div class="mb-4">
          <label
            for="kit-price"
            class="mb-1 block text-sm font-medium text-body"
          >Drumkit Price (0 = free)</label>
          <input
            id="kit-price"
            v-model.number="price"
            type="number"
            min="0"
            step="0.1"
            required
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Enter Kit Price ..."
          >
        </div>
      </div>
    </div>

    <div class="mt-4">
      <RichTextEditor v-model="about" />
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
