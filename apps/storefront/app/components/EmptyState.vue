<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    message?: string;
  }>(),
  { message: "" },
);
</script>

<template>
  <div class="flex flex-col items-center justify-center px-4 py-12 text-center text-[#666]">
    <Icon
      name="lucide:folder-open"
      class="mb-3 text-[3rem] text-[#ccc]"
      aria-hidden="true"
    />
    <h3 class="mb-1 text-[1.1rem] font-semibold text-body">
      {{ title }}
    </h3>
    <p
      v-if="message"
      class="mb-4 max-w-[32rem] text-sm"
    >
      {{ message }}
    </p>
    <slot />
  </div>
</template>
