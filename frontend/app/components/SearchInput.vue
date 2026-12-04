<script setup lang="ts">
const model = defineModel<string>({ default: "" });

withDefaults(
  defineProps<{
    placeholder?: string;
    label?: string;
    id?: string;
  }>(),
  {
    placeholder: "Search...",
    label: "Search",
    id: "search-input",
  },
);

function clear() {
  model.value = "";
}
</script>

<template>
  <div class="search-input">
    <label :for="id" class="sr-only">{{ label }}</label>
    <i class="ti-search search-input__icon" aria-hidden="true" />
    <input
      :id="id"
      v-model="model"
      type="search"
      class="form-control search-input__field"
      :placeholder="placeholder"
      autocomplete="off"
    >
    <button
      v-if="model"
      type="button"
      class="search-input__clear"
      aria-label="Clear search"
      @click="clear"
    >
      &times;
    </button>
  </div>
</template>

<style scoped>
.search-input {
  position: relative;
  max-width: 360px;
  width: 100%;
}

.search-input__icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #868686;
  pointer-events: none;
}

.search-input__field {
  padding-left: 36px;
  padding-right: 34px;
}

.search-input__clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  font-size: 1.25rem;
  line-height: 1;
  color: #868686;
  cursor: pointer;
}
</style>
