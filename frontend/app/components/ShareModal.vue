<script setup lang="ts">
const open = defineModel<boolean>("open", { required: true });

const props = withDefaults(
  defineProps<{
    title: string;
    summary?: string;
    image?: string;
    shared?: string;
  }>(),
  {
    summary: "",
    image: "",
    shared: "This",
  },
);

const toast = useToast();
const { copy } = useClipboard();

const pageUrl = ref("");

watch(open, (isOpen) => {
  if (isOpen && import.meta.client) pageUrl.value = window.location.href;
});

const encodedUrl = computed(() => encodeURIComponent(pageUrl.value));
const encodedText = computed(() =>
  encodeURIComponent(`${props.title} — ${props.summary}`.trim()),
);

const twitterUrl = computed(
  () => `https://twitter.com/intent/tweet?text=${encodedText.value}&url=${encodedUrl.value}`,
);

const facebookUrl = computed(
  () => `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl.value}`,
);

const whatsappUrl = computed(
  () => `https://api.whatsapp.com/send?text=${encodedText.value}%20${encodedUrl.value}`,
);

function popup(url: string) {
  window.open(
    url,
    "sharewindow",
    "left=70,top=20,width=600,height=700,toolbar=0,resizable=1",
  );
}

async function copyLink() {
  const copied = await copy(pageUrl.value);
  if (copied) toast.success(`${props.shared} Link Copied!`);
  else toast.error(`${props.shared} Link Not Copied!`);
}
</script>

<template>
  <BaseModal v-model:open="open" size="sm" title="Share">
    <div class="share-modal">
      <p>Share {{ shared }}</p>
      <div class="share-modal__items">
        <button
          type="button"
          class="share-modal__item"
          aria-label="Share on Twitter"
          @click="popup(twitterUrl)"
        >
          <i class="ti-twitter share-modal__icon" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="share-modal__item"
          aria-label="Share on Facebook"
          @click="popup(facebookUrl)"
        >
          <i class="ti-facebook share-modal__icon" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="share-modal__item"
          aria-label="Share on WhatsApp"
          @click="popup(whatsappUrl)"
        >
          <i class="fa fa-whatsapp share-modal__icon" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="share-modal__item"
          aria-label="Copy link"
          @click="copyLink"
        >
          <i class="ti-clipboard share-modal__icon" aria-hidden="true" />
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.share-modal {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.share-modal p {
  font-size: 1.4rem;
}

.share-modal__items {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.share-modal__item {
  border: 0;
  background: transparent;
  cursor: pointer;
  padding: 0.35rem 0.6rem;
}

.share-modal__icon {
  font-size: 1.6rem;
  color: #111;
}

.share-modal__item:hover .share-modal__icon {
  color: orangered;
}
</style>
