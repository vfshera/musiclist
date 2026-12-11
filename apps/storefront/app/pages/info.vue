<script setup lang="ts">
definePageMeta({
  name: "info",
  layout: "default",
});

useSeo("Info", "File specs and upload notes for Musiclist beats, drumkits, blog posts, and gallery images.");

type TabId = "beats" | "drumkits" | "blog" | "gallery";

const activeTab = ref<TabId>("beats");

const tabs: Array<{ id: TabId; label: string; name: string; note: string }> = [
  { id: "beats", label: "Beats", name: "Beat", note: "Covers, previews, and license links." },
  { id: "drumkits", label: "Drumkits", name: "Drumkit", note: "Pack artwork, sample, and delivery file." },
  { id: "blog", label: "Blog", name: "Blog", note: "Editorial image and post fields." },
  { id: "gallery", label: "Gallery", name: "Gallery", note: "Archive image sizing." },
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
  <div class="min-h-screen bg-ink pb-20 pt-[60px] text-paper">
    <StoreContainer class="py-10 md:py-16">
      <nav
        aria-label="Breadcrumb"
        class="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke"
      >
        <NuxtLink
          to="/"
          class="transition-colors duration-150 hover:text-paper"
        >Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">Info</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div>
          <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
            Studio reference
          </p>
          <h1 class="mt-3 font-display text-[clamp(3rem,7vw,5.6rem)] uppercase leading-[0.88] text-paper">
            File specs,<br>
            kept clean.
          </h1>
        </div>
        <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65 lg:pb-1">
          Upload sizes and field notes for the catalog. Pick a section, match the format, keep the crate consistent.
        </p>
      </div>

      <div class="mt-8 flex flex-col gap-3 border-b border-white/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="m-0 font-mono text-[8px] uppercase tracking-[0.16em] text-smoke">
            Selected section
          </p>
          <h2 class="mt-2 font-display text-[2rem] uppercase leading-none text-paper md:text-[2.8rem]">
            {{ tabName }} info
          </h2>
        </div>

        <div
          class="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Info sections"
        >
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            class="inline-flex h-11 items-center border px-4 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-150"
            :class="activeTab === tab.id ? 'border-accent bg-accent text-ink' : 'border-white/20 text-paper/75 hover:border-paper hover:text-paper'"
            @click="setTab(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div class="border border-white/15 bg-ink-2 p-4 md:p-5">
          <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <p class="m-0 font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">
              Visual guide
            </p>
            <p class="m-0 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
              {{ sizes[activeTab] }}
            </p>
          </div>

          <div class="mt-4 flex aspect-[4/5] items-center justify-center border border-white/10 bg-[linear-gradient(180deg,rgba(255,69,0,0.16),rgba(17,17,17,0.0)_35%),linear-gradient(135deg,#1d1c1a,#111111)] p-6 text-center">
            <div>
              <p class="m-0 font-display text-[clamp(3rem,8vw,5.5rem)] uppercase leading-[0.85] text-paper/20">
                {{ activeTab === 'blog' || activeTab === 'gallery' ? 'Image' : 'Cover' }}
              </p>
              <p class="m-0 mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/60">
                {{ sizes[activeTab] }}
              </p>
            </div>
          </div>

          <p class="m-0 mt-4 text-sm leading-relaxed text-paper/60">
            {{ tabs.find(tab => tab.id === activeTab)?.note }}
          </p>
        </div>

        <div class="min-w-0 border border-white/15 bg-[#141312] p-5 md:p-6">
          <div class="flex items-center gap-3 border-b border-white/10 pb-4">
            <span class="flex h-10 w-10 items-center justify-center border border-accent/40 text-accent">
              <Icon
                name="lucide:info"
                class="size-4"
                aria-hidden="true"
              />
            </span>
            <div>
              <p class="m-0 font-mono text-[8px] uppercase tracking-[0.16em] text-smoke">
                Spec sheet
              </p>
              <p class="m-0 mt-1 text-sm text-paper/75">
                {{ tabName }} fields and formats
              </p>
            </div>
          </div>

          <div
            v-show="activeTab === 'beats'"
            class="mt-2"
          >
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:image"
                class="text-accent"
                aria-hidden="true"
              /> Beat Cover</span>
              <span class="text-paper/60">Size {{ sizes.beats }}</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:music"
                class="text-accent"
                aria-hidden="true"
              /> Sample Audio</span>
              <span class="text-paper/60">MUST be of type .mp3</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:type"
                class="text-accent"
                aria-hidden="true"
              /> Title</span>
              <span class="text-paper/60">Write In Sentence Case (without hyphen or underscore)</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:key-round"
                class="text-accent"
                aria-hidden="true"
              /> BPM &amp; Key</span>
              <span class="text-paper/60">Accepted Format 96.0 , C# Major</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:tag"
                class="text-accent"
                aria-hidden="true"
              /> Tags</span>
              <span class="text-paper/60">Write In Lowercase</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:link"
                class="text-accent"
                aria-hidden="true"
              /> MP3 LINK</span>
              <span class="text-paper/60">Link To Basic License (BSC)</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:link"
                class="text-accent"
                aria-hidden="true"
              /> MP3 + WAV LINK</span>
              <span class="text-paper/60">Link To Premium License (PRE)</span>
            </div>
            <div class="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:link"
                class="text-accent"
                aria-hidden="true"
              /> MP3 + WAV + STEMS LINK</span>
              <span class="text-paper/60">Link To Unlimited License (UNL)</span>
            </div>
          </div>

          <div
            v-show="activeTab === 'drumkits'"
            class="mt-2"
          >
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:image"
                class="text-accent"
                aria-hidden="true"
              /> Drumkit Cover</span><span class="text-paper/60">Size {{ sizes.drumkits }}</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:music"
                class="text-accent"
                aria-hidden="true"
              /> Sample Audio</span><span class="text-paper/60">MUST be of type .mp3</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:type"
                class="text-accent"
                aria-hidden="true"
              /> Title</span><span class="text-paper/60">Write In Sentence Case (without hyphen or underscore)</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:dollar-sign"
                class="text-accent"
                aria-hidden="true"
              /> Price</span><span class="text-paper/60">Accepted ONLY numbers to 2 Decimal Points</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:layers"
                class="text-accent"
                aria-hidden="true"
              /> Type</span><span class="text-paper/60">Write In Sentence Case</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:link"
                class="text-accent"
                aria-hidden="true"
              /> Drumkit Link</span><span class="text-paper/60">Link To Drumkit Zip File</span>
            </div>
            <div class="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:circle-help"
                class="text-accent"
                aria-hidden="true"
              /> About Kit Area</span><span class="text-paper/60">Use Accepted Formats with Sentence Case</span>
            </div>
          </div>

          <div
            v-show="activeTab === 'blog'"
            class="mt-2"
          >
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:image"
                class="text-accent"
                aria-hidden="true"
              /> Blog Image</span><span class="text-paper/60">Size {{ sizes.blog }}</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:type"
                class="text-accent"
                aria-hidden="true"
              /> Title</span><span class="text-paper/60">Write In Sentence Case (without hyphen or underscore)</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:layers"
                class="text-accent"
                aria-hidden="true"
              /> Category</span><span class="text-paper/60">Just Choose From Dropdown</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:tag"
                class="text-accent"
                aria-hidden="true"
              /> Add Category Button</span><span class="text-paper/60">Use Sentence Case</span>
            </div>
            <div class="flex flex-col gap-1 border-b border-dotted border-white/15 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:link"
                class="text-accent"
                aria-hidden="true"
              /> Link</span><span class="text-paper/60">Link To Related Files Accounts etc</span>
            </div>
            <div class="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:file-text"
                class="text-accent"
                aria-hidden="true"
              /> Content</span><span class="text-paper/60">Use Accepted Formats with The Text Editor</span>
            </div>
          </div>

          <div
            v-show="activeTab === 'gallery'"
            class="mt-2"
          >
            <div class="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span class="flex items-center gap-2 font-semibold text-paper"><Icon
                name="lucide:image"
                class="text-accent"
                aria-hidden="true"
              /> Gallery Image</span>
              <span class="text-paper/60">Size {{ sizes.gallery }}</span>
            </div>
          </div>
        </div>
      </div>
    </StoreContainer>
  </div>
</template>
