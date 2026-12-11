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
  encodeURIComponent(`${props.title} - ${props.summary}`.trim()),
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
  <BaseModal
    v-model:open="open"
    size="sm"
    title="Share"
  >
    <div class="flex flex-col items-center justify-center">
      <p class="mb-4 text-[1.4rem] text-body">
        Share {{ shared }}
      </p>
      <div class="flex w-full justify-between">
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent px-2.5 py-1.5 text-[#111] transition-colors hover:text-[orangered]"
          aria-label="Share on Twitter"
          @click="popup(twitterUrl)"
        >
          <Icon
            name="mdi:twitter"
            class="text-[1.6rem]"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent px-2.5 py-1.5 text-[#111] transition-colors hover:text-[orangered]"
          aria-label="Share on Facebook"
          @click="popup(facebookUrl)"
        >
          <Icon
            name="mdi:facebook"
            class="text-[1.6rem]"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent px-2.5 py-1.5 text-[#111] transition-colors hover:text-[orangered]"
          aria-label="Share on WhatsApp"
          @click="popup(whatsappUrl)"
        >
          <Icon
            name="mdi:whatsapp"
            class="text-[1.6rem]"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent px-2.5 py-1.5 text-[#111] transition-colors hover:text-[orangered]"
          aria-label="Copy link"
          @click="copyLink"
        >
          <Icon
            name="lucide:clipboard-copy"
            class="text-[1.6rem]"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  </BaseModal>
</template>
