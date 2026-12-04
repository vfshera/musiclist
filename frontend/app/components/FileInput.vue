<script setup lang="ts">
const model = defineModel<File | null>({ default: null });

const props = withDefaults(
  defineProps<{
    label: string;
    accept?: string;
    currentUrl?: string;
    hint?: string;
  }>(),
  {
    accept: "image/*",
    currentUrl: "",
    hint: "",
  },
);

const input = ref<HTMLInputElement | null>(null);
const previewUrl = ref("");
const fileName = computed(() => model.value?.name ?? "");

watch(model, (file) => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = file ? URL.createObjectURL(file) : "";
});

const shownUrl = computed(() => previewUrl.value || props.currentUrl);
const isImage = computed(() => props.accept.startsWith("image/"));

function pick() {
  input.value?.click();
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement;
  model.value = target.files?.[0] ?? null;
}

function reset() {
  model.value = null;
  if (input.value) input.value.value = "";
}

onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
});
</script>

<template>
  <div class="file-input">
    <label class="file-input__label">{{ label }}</label>

    <div class="file-input__row">
      <div v-if="shownUrl && isImage" class="file-input__preview">
        <img :src="shownUrl" :alt="`${label} preview`">
      </div>
      <div v-else-if="shownUrl" class="file-input__file">
        <i class="ti-music-alt" aria-hidden="true" />
        <span>{{ fileName || 'Current file' }}</span>
      </div>

      <div class="file-input__actions">
        <button type="button" class="btn btn-sm btn-outline-secondary" @click="pick">
          {{ shownUrl ? 'Replace' : 'Choose file' }}
        </button>
        <button
          v-if="model"
          type="button"
          class="btn btn-sm btn-link text-danger"
          @click="reset"
        >
          Remove
        </button>
        <span v-if="fileName" class="file-input__name">{{ fileName }}</span>
      </div>
    </div>

    <p v-if="hint" class="file-input__hint">{{ hint }}</p>

    <input
      ref="input"
      class="file-input__native"
      type="file"
      :accept="accept"
      @change="onChange"
    >
  </div>
</template>

<style scoped>
.file-input {
  margin-bottom: 1rem;
}

.file-input__label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.35rem;
}

.file-input__row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.file-input__preview img {
  height: 64px;
  width: 64px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #e5e5e5;
}

.file-input__file {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  color: #555;
}

.file-input__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.file-input__name {
  font-size: 0.85rem;
  color: #777;
}

.file-input__hint {
  margin: 0.35rem 0 0;
  font-size: 0.8rem;
  color: #888;
}

.file-input__native {
  display: none;
}
</style>
