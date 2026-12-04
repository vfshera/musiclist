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
  <div class="info">
    <div class="info-header">
      <h3>
        <i class="info-icon ti-info-alt" aria-hidden="true" />
        {{ tabName }} Info
      </h3>

      <div class="info-tabs">
        <template v-for="(tab, index) in tabs" :key="tab.id">
          <span class="tab-item" :class="{ 'active-tab': activeTab === tab.id }">
            <button
              type="button"
              class="tab-link"
              @click="setTab(tab.id)"
            >
              {{ tab.label }}
            </button>
          </span>
          <span v-if="index < tabs.length - 1" class="dot">.</span>
        </template>
      </div>
    </div>

    <div class="tab-content">
      <div v-show="activeTab === 'beats'" class="beat-info row">
        <div class="info-visual col-md-5">
          <div class="visual-img">
            COVER <br>
            <span>{{ sizes.beats }}</span>
          </div>
        </div>

        <div class="info-notes col-md-7">
          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-image" aria-hidden="true" /> Beat Cover
            </span>
            <span class="info-param-value">Size {{ sizes.beats }}</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-music" aria-hidden="true" /> Sample Audio
            </span>
            <span class="info-param-value">MUST be of type .mp3</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-text" aria-hidden="true" /> Title
            </span>
            <span class="info-param-value">
              Write In Sentence Case (without hyphen or underscore)
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-key" aria-hidden="true" /> BPM &amp; Key
            </span>
            <span class="info-param-value">
              Accepted Format 96.0 , C# Major
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-tag" aria-hidden="true" /> Tags
            </span>
            <span class="info-param-value">Write In Lowercase</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-link" aria-hidden="true" /> MP3 LINK
            </span>
            <span class="info-param-value">
              Link To Basic License (BSC)
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-link" aria-hidden="true" />
              MP3 + WAV LINK
            </span>
            <span class="info-param-value">
              Link To Premium License (PRE)
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-link" aria-hidden="true" />
              MP3 + WAV + STEMS LINK
            </span>
            <span class="info-param-value">
              Link To Unlimited License (UNL)
            </span>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'drumkits'" class="kit-info row">
        <div class="info-visual col-md-5">
          <div class="visual-img">
            COVER<br>
            <span>{{ sizes.drumkits }}</span>
          </div>
        </div>

        <div class="info-notes col-md-7">
          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-image" aria-hidden="true" /> Drumkit Cover
            </span>
            <span class="info-param-value">Size {{ sizes.drumkits }}</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-music" aria-hidden="true" /> Sample Audio
            </span>
            <span class="info-param-value">MUST be of type .mp3</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-text" aria-hidden="true" /> Title
            </span>
            <span class="info-param-value">
              Write In Sentence Case (without hyphen or underscore)
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-money" aria-hidden="true" /> Price
            </span>
            <span class="info-param-value">
              Accepted ONLY numbers to 2 Decimal Points
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-layers" aria-hidden="true" /> Type
            </span>
            <span class="info-param-value">Write In Sentence Case</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-link" aria-hidden="true" /> Drumkit Link
            </span>
            <span class="info-param-value">
              Link To Drumkit Zip File
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-help" aria-hidden="true" />
              About Kit Area
            </span>
            <span class="info-param-value">
              Use Accepted Formats with Sentence Case
            </span>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'blog'" class="blog-info row">
        <div class="info-visual col-md-5">
          <div class="visual-img">
            IMAGE<br>
            <span>{{ sizes.blog }}</span>
          </div>
        </div>

        <div class="info-notes col-md-7">
          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-image" aria-hidden="true" /> Blog Image
            </span>
            <span class="info-param-value">Size {{ sizes.blog }}</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-text" aria-hidden="true" /> Title
            </span>
            <span class="info-param-value">
              Write In Sentence Case (without hyphen or underscore)
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-layers" aria-hidden="true" /> Category
            </span>
            <span class="info-param-value">
              Just Choose From Dropdown
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-tag" aria-hidden="true" />
              Add Category Button
            </span>
            <span class="info-param-value">Use Sentence Case</span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-link" aria-hidden="true" /> Link
            </span>
            <span class="info-param-value">
              Link To Related Files Accounts etc
            </span>
          </div>

          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-thought" aria-hidden="true" /> Content
            </span>
            <span class="info-param-value">
              Use Accepted Formats with The Text Editor
            </span>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'gallery'" class="gallery-info row">
        <div class="info-visual col-md-8">
          <div class="visual-img">
            IMAGE<br>
            <span>{{ sizes.gallery }}</span>
          </div>
        </div>

        <div class="info-notes col-md-4">
          <div class="info-item">
            <span class="info-param">
              <i class="info-icon ti-image" aria-hidden="true" />
              Gallery Image
            </span>
            <span class="info-param-value">Size {{ sizes.gallery }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.info {
  margin-top: 60px;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.info-header {
  background-color: white;
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  border-bottom: 1px #11111122 solid;
}

.info-tabs {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 30%;
}

.tab-item {
  width: 20%;
  display: flex;
  justify-content: center;
}

.dot {
  display: flex;
  justify-content: center;
  align-items: center;
}

.active-tab {
  border-bottom: 2px #11111177 solid;
}

.tab-link {
  border: 0;
  background: transparent;
  padding: 0.25rem 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.active-tab .tab-link {
  color: #111111;
  font-weight: bold;
}

.tab-content {
  padding: 10px 30px 10px 20px;
  width: 100%;
  min-height: 70vh;
  background-color: white;
  border-bottom-left-radius: 10px;
  border-bottom-right-radius: 10px;
}

.beat-info,
.gallery-info,
.blog-info,
.kit-info {
  min-height: 65vh;
}

.info-notes {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.info-item {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px #8c8c8c33 dotted;
  padding-bottom: 10px;
}

.info-param-value {
  text-align: right;
}

.info-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}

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

@keyframes imggradient {
  0% {
    background-position: 0%;
  }

  100% {
    background-position: 1000%;
  }
}

.visual-img span {
  color: #11111177;
  font-weight: bolder;
  text-align: center;
  font-size: 3rem;
}

.ti-info-alt {
  font-size: 1.5rem;
  color: #03a9f3;
}

.info-icon {
  margin-right: 10px;
}

@media (max-width: 1024px) {
  .info-tabs {
    width: 45%;
  }

  .visual-img {
    font-size: 3rem;
  }

  .visual-img span {
    font-size: 2rem;
  }
}

@media (max-width: 760px) {
  .info {
    margin-top: 56px;
    padding: 10px;
  }

  .info-header {
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
  }

  .info-tabs {
    width: 100%;
  }

  .visual-img {
    min-height: 220px;
    margin-bottom: 1rem;
  }

  .info-param-value {
    max-width: 55%;
  }
}
</style>
