<script setup lang="ts">
import type { BeatAdmin, BeatFormPayload } from "#shared/types";

const props = withDefaults(
  defineProps<{
    beat?: BeatAdmin | null;
    submitting?: boolean;
    submitLabel?: string;
  }>(),
  {
    beat: null,
    submitting: false,
    submitLabel: "Post",
  },
);

const emit = defineEmits<{ submit: [payload: BeatFormPayload] }>();

const toast = useToast();

const title = ref("");
const bpmkey = ref("");
const basic = ref("");
const premium = ref("");
const unlimited = ref("");
const isPaid = ref(true);
const tags = ref<string[]>([]);
const tagInput = ref("");
const cover = ref<File | null>(null);
const sample = ref<File | null>(null);

const existingCover = computed(() => props.beat?.cover ?? "");
const existingSample = computed(() => props.beat?.sample ?? "");

watch(
  () => props.beat,
  (beat) => {
    if (!beat) return;
    title.value = beat.title;
    bpmkey.value = beat.bpmkey;
    basic.value = beat.basic;
    premium.value = beat.premium;
    unlimited.value = beat.unlimited;
    isPaid.value = beat.isPaid;
    tags.value = beat.tags
      .split(",")
      .map(tag => tag.trim())
      .filter(Boolean);
    cover.value = null;
    sample.value = null;
  },
  { immediate: true },
);

function addTag() {
  const value = tagInput.value.trim();

  if (!value) return;

  if (tags.value.includes(value)) {
    toast.error("Tag Already Exists!");
    return;
  }

  if (tags.value.length >= 5) {
    toast.error("Max Tags Limit Reached!");
    return;
  }

  tags.value.push(value);
  tagInput.value = "";
}

function removeTag(index: number) {
  tags.value.splice(index, 1);
}

function submit() {
  if (
    !title.value
    || !bpmkey.value
    || !basic.value
    || !premium.value
    || !unlimited.value
  ) {
    toast.error("Ensure All Fields Are Filled!");
    return;
  }

  if (!cover.value && !existingCover.value) {
    toast.error("Choose A Beat Cover!");
    return;
  }

  if (!sample.value && !existingSample.value) {
    toast.error("Choose A Sample Audio!");
    return;
  }

  if (!tags.value.length) {
    toast.error("Add At Least One Tag!");
    return;
  }

  emit("submit", {
    title: title.value,
    tags: tags.value.join(","),
    bpmkey: bpmkey.value,
    isPaid: isPaid.value,
    cover: cover.value,
    sample: sample.value,
    basic: basic.value,
    premium: premium.value,
    unlimited: unlimited.value,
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
          v-model="cover"
          label="Beat Cover"
          accept="image/*"
          :current-url="existingCover"
          hint="1000px by 1000px"
        />

        <FileInput
          v-model="sample"
          label="Sample Audio"
          accept="audio/*"
          hint="MUST be of type .mp3"
        />

        <div class="mb-4">
          <label
            for="beat-key"
            class="mb-1 block text-sm font-medium text-body"
          >BPM , Key</label>
          <input
            id="beat-key"
            v-model="bpmkey"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="As 96.0 , C# Major ...."
          >
        </div>

        <div class="mb-4">
          <label
            for="beat-tags"
            class="mb-1 block text-sm font-medium text-body"
          >Beat Tags</label>
          <input
            id="beat-tags"
            v-model="tagInput"
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Afrobeat , Gengetone , Hip Hop ...."
            @keydown.enter.prevent="addTag"
          >
          <small class="text-sm text-[#777]">Press Enter to add a tag (max 5).</small>
        </div>
      </div>

      <div>
        <div class="mb-4">
          <label
            for="title"
            class="mb-1 block text-sm font-medium text-body"
          >Beat Title</label>
          <input
            id="title"
            v-model="title"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Beat title goes here ...."
          >
        </div>

        <div class="mb-4">
          <label
            for="basic-link"
            class="mb-1 block text-sm font-medium text-body"
          >
            MP3 LINK <Icon
              name="lucide:dollar-sign"
              class="inline h-3.5 w-3.5"
              aria-hidden="true"
            />
          </label>
          <input
            id="basic-link"
            v-model="basic"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Link to Basic Beat"
          >
        </div>

        <div class="mb-4">
          <label
            for="premium-link"
            class="mb-1 block text-sm font-medium text-body"
          >
            MP3 + WAV LINK <Icon
              name="lucide:dollar-sign"
              class="inline h-3.5 w-3.5"
              aria-hidden="true"
            />
            <Icon
              name="lucide:dollar-sign"
              class="inline h-3.5 w-3.5"
              aria-hidden="true"
            />
          </label>
          <input
            id="premium-link"
            v-model="premium"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Link to Premium Beat"
          >
        </div>

        <div class="mb-4">
          <label
            for="unlimited-link"
            class="mb-1 block text-sm font-medium text-body"
          >
            MP3 + WAV + STEMS LINK <Icon
              name="lucide:dollar-sign"
              class="inline h-3.5 w-3.5"
              aria-hidden="true"
            />
            <Icon
              name="lucide:dollar-sign"
              class="inline h-3.5 w-3.5"
              aria-hidden="true"
            />
            <Icon
              name="lucide:dollar-sign"
              class="inline h-3.5 w-3.5"
              aria-hidden="true"
            />
          </label>
          <input
            id="unlimited-link"
            v-model="unlimited"
            required
            type="text"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff]"
            placeholder="Link to Unlimited Beat"
          >
        </div>
      </div>
    </div>

    <div
      v-if="tags.length"
      class="mt-2"
    >
      <span class="text-sm font-semibold text-body">TAGS</span>
      <ul class="mt-2 flex list-none flex-wrap gap-2 p-0">
        <li
          v-for="(tag, index) in tags"
          :key="tag"
          class="inline-flex items-center gap-2 rounded-full bg-[#f1f3f5] px-3 py-1 text-sm"
        >
          <span>{{ tag }}</span>
          <button
            type="button"
            class="cursor-pointer border-0 bg-transparent text-[#666] hover:text-[#111]"
            :aria-label="`Remove ${tag}`"
            @click="removeTag(index)"
          >
            &times;
          </button>
        </li>
      </ul>
    </div>

    <div class="mt-4 flex flex-col items-center justify-center">
      <input
        id="payswitch"
        v-model="isPaid"
        type="checkbox"
        class="payswitch"
      >
      <label
        for="payswitch"
        class="mt-2 text-sm font-semibold text-body"
      >{{ isPaid ? 'PAID BEAT' : 'FREE BEAT' }}</label>
    </div>

    <div class="mt-4 flex justify-end gap-2">
      <slot
        name="actions"
        :submit-label="submitLabel"
        :submitting="submitting"
      />
    </div>
  </form>
</template>

<style scoped>
/* scoped-exception: paid/free switch track and thumb pseudo-element */
.payswitch {
  position: relative;
  height: 20px;
  width: 50px;
  appearance: none;
  background: var(--color-switch-off);
  outline: none;
  border-radius: 10px;
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}

.payswitch:checked {
  background: var(--color-switch-on);
}

.payswitch::before {
  content: '';
  position: absolute;
  top: 0.25px;
  left: 0.5px;
  height: 19.5px;
  width: 19.5px;
  background-color: white;
  border-radius: 50%;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: 0.5s;
}

.payswitch:checked::before {
  left: 29.5px;
}
</style>
