<script setup lang="ts">
import type { BeatFormPayload } from '#shared/types'

definePageMeta({
  name: 'viewBeat',
  layout: 'admin',
  middleware: 'auth',
  validate: route => /^\d+$/.test(String(route.params.id)),
})

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
const toast = useToast()
const { confirm } = useConfirm()

const id = computed(() => Number(route.params.id))

const { data: beat, pending, error, refresh } = await useAsyncData(
  () => `admin-beat-${id.value}`,
  () => getBeat(id.value),
  { watch: [id] },
)

useSeoMeta({
  title: () => `${beat.value?.title ?? 'Beat'} - Admin - Musiclist`,
})

const editOpen = ref(false)
const submitting = ref(false)

const licenses = computed(() => [
  { label: 'Basic', price: catalog.priceFor('BSC') },
  { label: 'Premium', price: catalog.priceFor('PRE') },
  { label: 'Unlimited', price: catalog.priceFor('UNL') },
])

onMounted(() => {
  void catalog.load()
})

async function update(payload: BeatFormPayload) {
  if (!beat.value) return
  submitting.value = true

  try {
    const message = await updateBeat(beat.value.id, payload)
    toast.success(message)
    editOpen.value = false
    await refresh()
  }
  catch {
    toast.error('Please Try Again!')
  }
  finally {
    submitting.value = false
  }
}

async function remove() {
  if (!beat.value) return

  const confirmed = await confirm({
    title: 'Delete Beat?',
    text: 'You won\'t be able to revert this!',
    confirmText: 'Yes, delete it!',
  })

  if (!confirmed) return

  try {
    const message = await deleteBeat(beat.value.id)
    toast.success(message)
    await navigateTo('/admin/beats')
  }
  catch {
    toast.error('Delete Failed!')
  }
}
</script>

<template>
  <div class="beat-container p-2">
    <div v-if="pending" class="page-loading">
      <div class="lds-dual-ring" />
    </div>

    <EmptyState
      v-else-if="error || !beat"
      title="Beat not found"
      message="It may have been deleted."
    >
      <NuxtLink to="/admin/beats" class="btn btn-primary">Back to beats</NuxtLink>
    </EmptyState>

    <div v-else class="beat">
      <div class="beat-header">
        <button class="back-btn" aria-label="Go back" @click="router.back()">
          <i class="ti-arrow-left" aria-hidden="true" />
        </button>

        <div class="beat-title">
          <SimplePlayer
            :music="{ title: beat.title, cover: beat.cover, sample: beat.sample }"
          />
        </div>

        <div class="updates p-2">
          <button
            class="edit-beat"
            aria-label="Edit beat"
            @click="editOpen = true"
          >
            <i class="ti-pencil" aria-hidden="true" />
          </button>
          <button
            class="delete-beat"
            aria-label="Delete beat"
            @click="remove"
          >
            <i class="ti-trash" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="beat-cover-info pt-2 px-3">
        <div class="beat-cover">
          <img :src="beat.cover" :alt="beat.title" height="300">
        </div>

        <div class="beat-info">
          <h3>Details</h3>
          <div class="d-flex pt-3">
            <span class="font-weight-bold">TAGS :</span>
            <div class="beat-tags d-flex flex-wrap">
              <span
                v-for="tag in beat.tags.split(',')"
                :key="tag"
                class="mx-1 badge badge-dark py-1 px-3"
              >
                #{{ tag }}
              </span>
            </div>
          </div>

          <div class="beat-about pt-2">
            <span class="font-weight-bold">BPM &amp; KEY : </span>{{ beat.bpmkey }}
          </div>

          <div class="pt-2">
            <span class="font-weight-bold">{{ beat.title }}</span> is
            {{ beat.isPaid ? 'For Sale' : 'Not For Sale' }}.
            <div class="pt-2 font-weight-bold">Pick Your Package Below :</div>
            <div class="beat-license">
              <button
                v-for="license in licenses"
                :key="license.label"
                :class="license.label.toLowerCase()"
                :disabled="!license.price"
              >
                {{ license.label }}
                {{ license.price ? `$${license.price.amount}` : '—' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <BaseModal v-model:open="editOpen" title="Edit Beat" size="lg">
      <BeatForm
        v-if="beat"
        :beat="beat"
        :submitting="submitting"
        submit-label="Update"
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
      </BeatForm>
    </BaseModal>
  </div>
</template>

<style scoped>
.page-loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.beat {
  background: #fff;
  border-radius: 10px;
  min-height: 70vh;
  padding-bottom: 1.5rem;
}

.beat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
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

.beat-title {
  flex: 1;
}

.updates {
  display: flex;
  gap: 0.5rem;
}

.edit-beat,
.delete-beat {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 25px;
  color: white;
  transition: 0.4s ease-in-out;
}

.edit-beat {
  background-color: #007bff;
}

.delete-beat {
  background-color: orangered;
}

.edit-beat:hover,
.delete-beat:hover {
  transform: scale(1.1);
}

.beat-cover-info {
  display: flex;
  gap: 2rem;
  align-items: flex-start;
}

.beat-cover img {
  width: 100%;
  max-width: 320px;
  object-fit: cover;
  border-radius: 8px;
}

.beat-info {
  flex: 1;
  padding-top: 1rem;
}

.beat-license {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.beat-license button {
  border: 0;
  border-radius: 8px;
  padding: 0.75rem 1.25rem;
  color: #111;
  font-weight: 600;
}

.bronze {
  background: #cd7f32;
}

.silver {
  background: #c0c0c0;
}

.gold {
  background: #ffd700;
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
  .beat-cover-info {
    flex-direction: column;
    align-items: center;
  }

  .beat-header {
    flex-wrap: wrap;
  }
}
</style>
