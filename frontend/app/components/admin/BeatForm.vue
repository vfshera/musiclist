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
  <form class="beat-form" @submit.prevent="submit">
    <div class="row">
      <div class="col-md-6">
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

        <div class="form-group">
          <label for="beat-key">BPM , Key</label>
          <input
            id="beat-key"
            v-model="bpmkey"
            required
            type="text"
            class="form-control"
            placeholder="As 96.0 , C# Major ...."
          >
        </div>

        <div class="form-group">
          <label for="beat-tags">Beat Tags</label>
          <input
            id="beat-tags"
            v-model="tagInput"
            type="text"
            class="form-control"
            placeholder="Afrobeat , Gengetone , Hip Hop ...."
            @keydown.enter.prevent="addTag"
          >
          <small class="text-muted">Press Enter to add a tag (max 5).</small>
        </div>
      </div>

      <div class="col-md-6">
        <div class="form-group">
          <label for="title">Beat Title</label>
          <input
            id="title"
            v-model="title"
            required
            type="text"
            class="form-control"
            placeholder="Beat title goes here ...."
          >
        </div>

        <div class="form-group basic">
          <label for="basic-link">
            MP3 LINK <i class="fa fa-usd" aria-hidden="true" />
          </label>
          <input
            id="basic-link"
            v-model="basic"
            required
            type="text"
            class="form-control"
            placeholder="Link to Basic Beat"
          >
        </div>

        <div class="form-group premium">
          <label for="premium-link">
            MP3 + WAV LINK <i class="fa fa-usd" aria-hidden="true" />
            <i class="fa fa-usd" aria-hidden="true" />
          </label>
          <input
            id="premium-link"
            v-model="premium"
            required
            type="text"
            class="form-control"
            placeholder="Link to Premium Beat"
          >
        </div>

        <div class="form-group unlimited">
          <label for="unlimited-link">
            MP3 + WAV + STEMS LINK <i class="fa fa-usd" aria-hidden="true" />
            <i class="fa fa-usd" aria-hidden="true" />
            <i class="fa fa-usd" aria-hidden="true" />
          </label>
          <input
            id="unlimited-link"
            v-model="unlimited"
            required
            type="text"
            class="form-control"
            placeholder="Link to Unlimited Beat"
          >
        </div>
      </div>
    </div>

    <div v-if="tags.length" class="tags-list">
      <span>TAGS</span>
      <ul class="tags-ul">
        <li v-for="(tag, index) in tags" :key="tag" class="tag-item px-2 mx-1">
          <span>{{ tag }}</span>
          <button
            type="button"
            class="tag-remove"
            :aria-label="`Remove ${tag}`"
            @click="removeTag(index)"
          >
            &times;
          </button>
        </li>
      </ul>
    </div>

    <div class="payment">
      <input
        id="payswitch"
        v-model="isPaid"
        type="checkbox"
        class="payswitch"
      >
      <label for="payswitch">{{ isPaid ? 'PAID BEAT' : 'FREE BEAT' }}</label>
    </div>

    <div class="beat-form__actions">
      <slot name="actions" :submit-label="submitLabel" :submitting="submitting" />
    </div>
  </form>
</template>

<style scoped>
.beat-form {
  padding: 0.25rem;
}

.payment {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-top: 1rem;
}

.payswitch {
  position: relative;
  height: 20px;
  width: 50px;
  appearance: none;
  background: #c6c6c6;
  outline: none;
  border-radius: 10px;
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}

.payswitch:checked {
  background: #03a9f4;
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

.basic label i {
  color: #ffd300;
}

.premium label i {
  color: #007bff;
}

.unlimited label i {
  color: green;
}

.tags-list {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-top: 0.75rem;
}

.tags-list > span {
  font-weight: bold;
  margin-right: 0.5rem;
}

.tags-ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  list-style: none;
  padding: 0;
  margin: 0;
}

.tags-ul .tag-item {
  background-color: #111111;
  color: white;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.tag-remove {
  border: 0;
  background: transparent;
  color: white;
  cursor: pointer;
  padding: 0 0.25rem;
}

.beat-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
