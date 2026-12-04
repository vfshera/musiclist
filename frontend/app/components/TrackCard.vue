<script setup lang="ts">
import type { Beat } from "#shared/types";

const props = defineProps<{
  beat: Beat;
  price?: string | null;
  showView?: boolean;
}>();

const emit = defineEmits<{
  play: [beat: Beat];
  add: [beat: Beat];
  view: [beat: Beat];
}>();

const tags = computed(() =>
  props.beat.tags
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean),
);

const priceLabel = computed(() => props.price ?? null);
</script>

<template>
  <article class="track-card">
    <button
      type="button"
      class="track-card__cover"
      :aria-label="`Play ${beat.title}`"
      @click="emit('play', beat)"
    >
      <img :src="beat.cover" :alt="`${beat.title} cover`" loading="lazy">
      <span class="track-card__play" aria-hidden="true">
        <i class="ti-control-play" />
      </span>
    </button>

    <div class="track-card__body">
      <h3 class="track-card__title">{{ beat.title }}</h3>
      <p class="track-card__bpm">{{ beat.bpmkey }}</p>
      <div class="track-card__tags">
        <span v-for="tag in tags" :key="tag">#{{ tag }}</span>
      </div>
    </div>

    <div class="track-card__actions">
      <span v-if="!beat.isPaid" class="track-card__price track-card__price--free">
        FREE
      </span>
      <button
        v-else
        type="button"
        class="track-card__price"
        :aria-label="`Add ${beat.title} to cart`"
        @click="emit('add', beat)"
      >
        <i class="ti-shopping-cart" aria-hidden="true" />
        <span>{{ priceLabel ? `$${priceLabel}` : 'ADD' }}</span>
      </button>

      <button
        v-if="showView"
        type="button"
        class="track-card__view"
        @click="emit('view', beat)"
      >
        View
      </button>
    </div>
  </article>
</template>

<style scoped>
.track-card {
  display: grid;
  grid-template-columns: 56px 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 2px solid rgba(0, 0, 0, 0.1);
}

.track-card__cover {
  position: relative;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  line-height: 0;
}

.track-card__cover img {
  height: 50px;
  width: 50px;
  object-fit: cover;
}

.track-card__play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgba(17, 17, 17, 0.45);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.track-card__cover:hover .track-card__play,
.track-card__cover:focus-visible .track-card__play {
  opacity: 1;
}

.track-card__body {
  min-width: 0;
}

.track-card__title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
}

.track-card__bpm {
  margin: 0;
  font-size: 0.8rem;
  font-style: italic;
  color: #666;
}

.track-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #777;
}

.track-card__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.track-card__price {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  height: 40px;
  min-width: 80px;
  justify-content: center;
  border: 0;
  border-radius: 10px;
  background: orangered;
  color: #fff;
  font-weight: 500;
  font-size: 0.85rem;
  cursor: pointer;
}

.track-card__price--free {
  background: #f4f3f177;
  color: #111;
  font-weight: 500;
}

.track-card__view {
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 6px;
  padding: 0.3rem 0.6rem;
  font-size: 0.75rem;
  cursor: pointer;
}

@media (max-width: 523px) {
  .track-card {
    grid-template-columns: 48px 1fr auto;
  }

  .track-card__price {
    min-width: 64px;
    font-size: 0.75rem;
  }

  .track-card__tags {
    display: none;
  }
}
</style>
