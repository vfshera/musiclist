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
  <div class="relative w-full max-w-[360px]">
    <label
      :for="id"
      class="sr-only"
    >{{ label }}</label>
    <Icon
      name="lucide:search"
      class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base text-[#868686]"
      aria-hidden="true"
    />
    <input
      :id="id"
      v-model="model"
      type="search"
      class="block w-full rounded border border-[#ced4da] bg-white py-[0.375rem] pr-[34px] pl-9 text-base leading-normal text-[#495057] outline-none transition-[border-color,box-shadow] duration-150 focus:border-[#80bdff] focus:shadow-[0_0_0_0.2rem_rgba(0,123,255,0.25)]"
      :placeholder="placeholder"
      autocomplete="off"
    >
    <button
      v-if="model"
      type="button"
      class="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 text-[1.25rem] leading-none text-[#868686]"
      aria-label="Clear search"
      @click="clear"
    >
      &times;
    </button>
  </div>
</template>
