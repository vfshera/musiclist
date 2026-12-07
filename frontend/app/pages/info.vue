<script setup lang="ts">
definePageMeta({
  name: "info",
  layout: "default",
});

useSeo("Info");

type TabId = "beats" | "drumkits" | "blog" | "gallery";

const activeTab = ref<TabId>("beats");

const tabs: Array<{ id: TabId; label: string; name: string }> = [
  { id: "beats", label: "Beats", name: "Beat" },
  { id: "drumkits", label: "Drumkits", name: "Drumkit" },
  { id: "blog", label: "Blog", name: "Blog" },
  { id: "gallery", label: "Gallery", name: "Gallery" },
];

const sizes: Record<TabId, string> = {
  beats: "1000px by 1000px",
  drumkits: "1000px by 1500px",
  blog: "6000px by 4000px",
  gallery: "1000px by 800px",
};

const tabName = computed(
  () => tabs.find(tab => tab.id === activeTab.value)?.name ?? "Beat",
);

function setTab(tab: TabId) {
  activeTab.value = tab;
}
</script>

<template>
  <div class="mt-[60px] flex flex-col p-5">
    <div class="flex items-center justify-between gap-4 rounded-t-[10px] border-b border-[#11111122] bg-white px-5 py-2.5 max-[900px]:flex-col max-[900px]:items-start">
      <h3 class="m-0 flex items-center gap-2 text-[1.75rem] font-bold text-body">
        <Icon name="lucide:info" class="text-accent" aria-hidden="true" />
        {{ tabName }} Info
      </h3>

      <div class="flex w-full max-w-[420px] items-center justify-between gap-2 max-[900px]:max-w-none">
        <template v-for="(tab, index) in tabs" :key="tab.id">
          <span
            class="flex justify-center border-b-2"
            :class="activeTab === tab.id ? 'border-[#11111177]' : 'border-transparent'"
          >
            <button
              type="button"
              class="cursor-pointer border-0 bg-transparent px-1 py-1 text-base"
              :class="activeTab === tab.id ? 'font-bold text-ink' : 'text-body'"
              @click="setTab(tab.id)"
            >
              {{ tab.label }}
            </button>
          </span>
          <span v-if="index < tabs.length - 1" class="flex items-center justify-center text-ink-soft">.</span>
        </template>
      </div>
    </div>

    <div class="min-h-[70vh] rounded-b-[10px] bg-white pt-2.5 pr-[30px] pb-2.5 pl-5">
      <div v-show="activeTab === 'beats'" class="flex min-h-[65vh] flex-wrap gap-y-4">
        <div class="flex w-full items-center justify-center px-2 md:w-5/12">
          <div class="visual-img">
            COVER <br>
            <span>{{ sizes.beats }}</span>
          </div>
        </div>

        <div class="w-full px-2 md:w-7/12">
          <div class="flex h-full flex-col justify-around gap-4">
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:image" class="text-accent" aria-hidden="true" /> Beat Cover</span>
              <span class="text-ink-soft">Size {{ sizes.beats }}</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:music" class="text-accent" aria-hidden="true" /> Sample Audio</span>
              <span class="text-ink-soft">MUST be of type .mp3</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:type" class="text-accent" aria-hidden="true" /> Title</span>
              <span class="text-ink-soft">Write In Sentence Case (without hyphen or underscore)</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:key-round" class="text-accent" aria-hidden="true" /> BPM &amp; Key</span>
              <span class="text-ink-soft">Accepted Format 96.0 , C# Major</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:tag" class="text-accent" aria-hidden="true" /> Tags</span>
              <span class="text-ink-soft">Write In Lowercase</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:link" class="text-accent" aria-hidden="true" /> MP3 LINK</span>
              <span class="text-ink-soft">Link To Basic License (BSC)</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:link" class="text-accent" aria-hidden="true" /> MP3 + WAV LINK</span>
              <span class="text-ink-soft">Link To Premium License (PRE)</span>
            </div>
            <div class="flex flex-col gap-1 pb-1 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:link" class="text-accent" aria-hidden="true" /> MP3 + WAV + STEMS LINK</span>
              <span class="text-ink-soft">Link To Unlimited License (UNL)</span>
            </div>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'drumkits'" class="flex min-h-[65vh] flex-wrap gap-y-4">
        <div class="flex w-full items-center justify-center px-2 md:w-5/12">
          <div class="visual-img">
            COVER<br>
            <span>{{ sizes.drumkits }}</span>
          </div>
        </div>
        <div class="w-full px-2 md:w-7/12">
          <div class="flex h-full flex-col justify-around gap-4">
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:image" class="text-accent" aria-hidden="true" /> Drumkit Cover</span><span class="text-ink-soft">Size {{ sizes.drumkits }}</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:music" class="text-accent" aria-hidden="true" /> Sample Audio</span><span class="text-ink-soft">MUST be of type .mp3</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:type" class="text-accent" aria-hidden="true" /> Title</span><span class="text-ink-soft">Write In Sentence Case (without hyphen or underscore)</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:dollar-sign" class="text-accent" aria-hidden="true" /> Price</span><span class="text-ink-soft">Accepted ONLY numbers to 2 Decimal Points</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:layers" class="text-accent" aria-hidden="true" /> Type</span><span class="text-ink-soft">Write In Sentence Case</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:link" class="text-accent" aria-hidden="true" /> Drumkit Link</span><span class="text-ink-soft">Link To Drumkit Zip File</span></div>
            <div class="flex flex-col gap-1 pb-1 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:circle-help" class="text-accent" aria-hidden="true" /> About Kit Area</span><span class="text-ink-soft">Use Accepted Formats with Sentence Case</span></div>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'blog'" class="flex min-h-[65vh] flex-wrap gap-y-4">
        <div class="flex w-full items-center justify-center px-2 md:w-5/12">
          <div class="visual-img">
            IMAGE<br>
            <span>{{ sizes.blog }}</span>
          </div>
        </div>
        <div class="w-full px-2 md:w-7/12">
          <div class="flex h-full flex-col justify-around gap-4">
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:image" class="text-accent" aria-hidden="true" /> Blog Image</span><span class="text-ink-soft">Size {{ sizes.blog }}</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:type" class="text-accent" aria-hidden="true" /> Title</span><span class="text-ink-soft">Write In Sentence Case (without hyphen or underscore)</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:layers" class="text-accent" aria-hidden="true" /> Category</span><span class="text-ink-soft">Just Choose From Dropdown</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:tag" class="text-accent" aria-hidden="true" /> Add Category Button</span><span class="text-ink-soft">Use Sentence Case</span></div>
            <div class="flex flex-col gap-1 border-b border-dotted border-[#8c8c8c33] pb-3 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:link" class="text-accent" aria-hidden="true" /> Link</span><span class="text-ink-soft">Link To Related Files Accounts etc</span></div>
            <div class="flex flex-col gap-1 pb-1 sm:flex-row sm:items-start sm:justify-between"><span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:file-text" class="text-accent" aria-hidden="true" /> Content</span><span class="text-ink-soft">Use Accepted Formats with The Text Editor</span></div>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'gallery'" class="flex min-h-[65vh] flex-wrap gap-y-4">
        <div class="flex w-full items-center justify-center px-2 md:w-8/12">
          <div class="visual-img">
            IMAGE<br>
            <span>{{ sizes.gallery }}</span>
          </div>
        </div>
        <div class="w-full px-2 md:w-4/12">
          <div class="flex h-full flex-col justify-around gap-4">
            <div class="flex flex-col gap-1 pb-1 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-body"><Icon name="lucide:image" class="text-accent" aria-hidden="true" /> Gallery Image</span>
              <span class="text-ink-soft">Size {{ sizes.gallery }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* scoped-exception: legacy animated placeholder gradient */
.visual-img {
  height: 90%;
  width: 90%;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 5rem;
  font-weight: bolder;
  text-align: center;
  color: #11111177;
  background: linear-gradient(
    45deg,
    #8c8c8c33,
    #8c8c8c77,
    #8c8c8ccc,
    #8c8c8c77,
    #8c8c8c99,
    #8c8c8c33
  );
  background-size: 1000%;
  animation: imggradient 20s linear infinite;
}

.visual-img span {
  color: #11111177;
  font-weight: bolder;
  text-align: center;
  font-size: 3rem;
}

@keyframes imggradient {
  0% {
    background-position: 0%;
  }

  100% {
    background-position: 1000%;
  }
}

@media (max-width: 1024px) {
  .visual-img {
    font-size: 3rem;
  }

  .visual-img span {
    font-size: 2rem;
  }
}
</style>
