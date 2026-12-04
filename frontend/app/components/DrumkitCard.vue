<script setup lang="ts">
import type { Drumkit } from "#shared/types";

defineProps<{ kit: Drumkit }>();

const emit = defineEmits<{ view: [kit: Drumkit] }>();
</script>

<template>
  <article class="drumkit-card">
    <button
      type="button"
      class="drumkit-card__figure"
      :style="{ backgroundImage: `url(${kit.image})` }"
      :aria-label="`View ${kit.title}`"
      @click="emit('view', kit)"
    >
      <span
        class="drumkit-card__price"
        :class="kit.isFree ? 'drumkit-card__price--free' : 'drumkit-card__price--paid'"
      >
        {{ kit.dprice }}
      </span>
      <span class="drumkit-card__caption">
        <strong>{{ kit.title }}</strong>
        <span>{{ kit.type }}</span>
      </span>
    </button>
  </article>
</template>

<style scoped>
.drumkit-card {
  flex: 1 1 260px;
  max-width: 320px;
  margin: 0.5rem;
}

.drumkit-card__figure {
  position: relative;
  display: block;
  width: 100%;
  height: 240px;
  border: 0;
  padding: 0;
  background-size: cover;
  background-position: center;
  cursor: pointer;
  overflow: hidden;
  text-align: left;
}

.drumkit-card__price {
  position: absolute;
  top: 0;
  right: 0;
  padding: 0.4rem 0.75rem;
  font-weight: 700;
  font-size: 0.85rem;
}

.drumkit-card__price--free {
  background: mediumseagreen;
  color: #fff;
}

.drumkit-card__price--paid {
  background: #fff;
  color: #111;
}

.drumkit-card__caption {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.9rem 1rem;
  background: linear-gradient(transparent, rgba(17, 17, 17, 0.85));
  color: #fff;
}

.drumkit-card__caption strong {
  font-size: 1.1rem;
}

.drumkit-card__caption span {
  font-size: 0.8rem;
  opacity: 0.8;
}
</style>
