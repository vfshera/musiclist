<script setup lang="ts">
import type { DrumkitAdmin, DrumkitFormPayload } from "#shared/types";

definePageMeta({
  name: "viewDrumkit",
  layout: "admin",
  middleware: "auth",
  validate: route => /^\d+$/.test(String(route.params.id)),
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { confirm } = useConfirm();

const id = computed(() => Number(route.params.id));

const { data: drumkit, pending, error, refresh } = await useFetch<DrumkitAdmin>(
  () => `/api/admin/drumkits/${id.value}`,
  { key: "admin-drumkit", watch: [id] },
);

useSeoMeta({
  title: () => `${drumkit.value?.title ?? "Drumkit"} - Admin - Musiclist`,
});

const editOpen = ref(false);
const submitting = ref(false);

async function update(payload: DrumkitFormPayload) {
  if (!drumkit.value) return;
  submitting.value = true;

  try {
    const message = await updateDrumkit(drumkit.value.id, payload);
    toast.success(message);
    editOpen.value = false;
    await refresh();
  }
  catch {
    toast.error("Please Try Again!");
  }
  finally {
    submitting.value = false;
  }
}

async function remove() {
  if (!drumkit.value) return;

  const confirmed = await confirm({
    title: "Delete Drumkit?",
    text: "You won't be able to revert this!",
    confirmText: "Yes, delete it!",
  });

  if (!confirmed) return;

  try {
    const message = await deleteDrumkit(drumkit.value.id);
    toast.success(message);
    await navigateTo("/admin/drumkits");
  }
  catch {
    toast.error("Delete Failed!");
  }
}
</script>

<template>
  <div class="drumkit-post p-4">
    <div v-if="pending" class="page-loading">
      <div class="lds-dual-ring" />
    </div>

    <EmptyState
      v-else-if="error || !drumkit"
      title="Drumkit not found"
      message="It may have been deleted."
    >
      <NuxtLink to="/admin/drumkits" class="btn btn-primary">Back to drumkits</NuxtLink>
    </EmptyState>

    <div v-else class="drumkit-outer">
      <div class="kit-header">
        <button class="back-btn" aria-label="Go back" @click="router.back()">
          <i class="ti-arrow-left" aria-hidden="true" />
        </button>

        <div class="kit-player">
          <SimplePlayer
            :music="{
              title: `${drumkit.type} - ${drumkit.title}`,
              cover: drumkit.image,
              sample: drumkit.sample,
            }"
          />
        </div>

        <div class="updates p-2">
          <button
            class="edit-drumkit"
            aria-label="Edit drumkit"
            @click="editOpen = true"
          >
            <i class="ti-pencil" aria-hidden="true" />
          </button>
          <button
            class="delete-drumkit"
            aria-label="Delete drumkit"
            @click="remove"
          >
            <i class="ti-trash" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="drumkit-inner">
        <div class="kit-sample-img col-md-5">
          <div
            class="kit-image mt-5"
            :style="{ backgroundImage: `url(${drumkit.image})` }"
            role="img"
            :aria-label="`${drumkit.title} cover`"
          />
        </div>

        <div class="drumkit-info col-md-6">
          <h3 class="title">
            {{ drumkit.title }}
            <span
              class="price-tag"
              :class="drumkit.isFree ? 'price-tag-free' : 'price-tag-paid'"
            >
              {{ drumkit.dprice }}
            </span>
          </h3>
          <div v-html="drumkit.about" />
          <p class="download-link">
            <span class="font-weight-bold">Download :</span>
            <a :href="drumkit.drumlink" target="_blank" rel="noopener noreferrer">
              {{ drumkit.drumlink }}
            </a>
          </p>
        </div>
      </div>
    </div>

    <BaseModal v-model:open="editOpen" title="Update Drumkit" size="lg">
      <DrumkitForm
        v-if="drumkit"
        :drumkit="drumkit"
        :submitting="submitting"
        @submit="update"
      >
        <template #actions="{ submitting: busy }">
          <button type="button" class="btn btn-secondary" @click="editOpen = false">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="busy">
            {{ busy ? 'Posting...' : 'Update' }}
          </button>
        </template>
      </DrumkitForm>
    </BaseModal>
  </div>
</template>

<style scoped>
.page-loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.drumkit-outer {
  background: #fff;
  border-radius: 10px;
  padding: 1rem;
  min-height: 70vh;
}

.kit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.back-btn {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 25px;
  background-color: #111111cc;
  color: white;
  transition: 0.4s ease-in-out;
}

.back-btn:hover {
  background-color: #cccccc99;
  color: #111111;
  transform: scale(1.1);
}

.kit-player {
  flex: 1;
}

.updates {
  display: flex;
  gap: 0.5rem;
}

.edit-drumkit,
.delete-drumkit {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 25px;
  color: white;
  transition: 0.4s ease-in-out;
}

.edit-drumkit {
  background-color: #007bff;
}

.delete-drumkit {
  background-color: orangered;
}

.edit-drumkit:hover,
.delete-drumkit:hover {
  transform: scale(1.1);
}

.drumkit-inner {
  display: flex;
  gap: 2rem;
  width: 100%;
  padding: 1rem;
}

.kit-image {
  height: 320px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
}

.drumkit-info {
  padding-top: 2rem;
}

.price-tag {
  border-radius: 5px;
  padding: 3px 10px;
  font-size: 1.1rem;
  font-weight: bold;
}

.price-tag-free {
  background: mediumseagreen;
  color: #fff;
}

.price-tag-paid {
  background: orangered;
  color: #fff;
}

.download-link {
  margin-top: 1rem;
  word-break: break-all;
}

.lds-dual-ring {
  display: inline-block;
  width: 80px;
  height: 80px;
}

.lds-dual-ring::after {
  content: ' ';
  display: block;
  width: 64px;
  height: 64px;
  margin: 8px;
  border-radius: 50%;
  border: 6px solid orangered;
  border-color: orangered transparent orangered transparent;
  animation: lds-dual-ring 1.2s linear infinite;
}

@keyframes lds-dual-ring {
  100% {
    transform: rotate(360deg);
  }
}

@media (max-width: 760px) {
  .drumkit-inner {
    flex-direction: column;
  }

  .kit-header {
    flex-wrap: wrap;
  }
}
</style>
