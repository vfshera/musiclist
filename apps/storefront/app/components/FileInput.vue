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
  <div class="mb-4">
    <label class="mb-[0.35rem] block font-semibold">{{ label }}</label>

    <div class="flex flex-wrap items-center gap-3">
      <div v-if="shownUrl && isImage">
        <img
          class="h-16 w-16 rounded-md border border-[#e5e5e5] object-cover"
          :src="shownUrl"
          :alt="`${label} preview`"
        >
      </div>
      <div
        v-else-if="shownUrl"
        class="flex items-center gap-[0.4rem] text-[0.9rem] text-[#555]"
      >
        <Icon
          name="lucide:music"
          aria-hidden="true"
        />
        <span>{{ fileName || 'Current file' }}</span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center rounded border border-[#6c757d] bg-transparent px-2 py-1 text-sm text-[#6c757d] hover:bg-[#6c757d] hover:text-white"
          @click="pick"
        >
          {{ shownUrl ? 'Replace' : 'Choose file' }}
        </button>
        <button
          v-if="model"
          type="button"
          class="cursor-pointer border-0 bg-transparent p-0 text-sm text-[#dc3545] underline"
          @click="reset"
        >
          Remove
        </button>
        <span
          v-if="fileName"
          class="text-[0.85rem] text-[#777]"
        >{{ fileName }}</span>
      </div>
    </div>

    <p
      v-if="hint"
      class="mt-[0.35rem] mb-0 text-[0.8rem] text-[#888]"
    >
      {{ hint }}
    </p>

    <input
      ref="input"
      class="hidden"
      type="file"
      :accept="accept"
      @change="onChange"
    >
  </div>
</template>
