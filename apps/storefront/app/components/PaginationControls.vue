<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    currentPage: number;
    lastPage: number;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

const emit = defineEmits<{ change: [page: number] }>();

const pages = computed(() => {
  const windowSize = 2;
  const start = Math.max(1, props.currentPage - windowSize);
  const end = Math.min(props.lastPage, props.currentPage + windowSize);
  const list: number[] = [];

  for (let page = start; page <= end; page += 1) list.push(page);

  return list;
});

function go(page: number) {
  if (props.disabled) return;
  if (page < 1 || page > props.lastPage || page === props.currentPage) return;
  emit("change", page);
}
</script>

<template>
  <nav
    v-if="lastPage > 1"
    class="mt-6"
    aria-label="Pagination"
  >
    <ul class="flex list-none flex-wrap justify-center gap-1 p-0">
      <li>
        <button
          type="button"
          class="min-w-9 cursor-pointer rounded border border-[#dee2e6] bg-white px-3 py-1.5 text-[#007bff] disabled:cursor-not-allowed disabled:text-[#999]"
          :disabled="currentPage <= 1 || disabled"
          aria-label="Previous page"
          @click="go(currentPage - 1)"
        >
          &laquo;
        </button>
      </li>

      <li v-if="pages[0] !== undefined && pages[0] > 1">
        <button
          type="button"
          class="min-w-9 cursor-pointer rounded border border-[#dee2e6] bg-white px-3 py-1.5 text-[#007bff]"
          @click="go(1)"
        >
          1
        </button>
      </li>
      <li v-if="pages[0] !== undefined && pages[0] > 2">
        <span class="inline-block min-w-9 rounded border border-[#dee2e6] bg-white px-3 py-1.5 text-[#666]">&hellip;</span>
      </li>

      <li
        v-for="page in pages"
        :key="page"
      >
        <button
          type="button"
          class="min-w-9 cursor-pointer rounded border px-3 py-1.5"
          :class="page === currentPage ? 'border-[#007bff] bg-[#007bff] text-white' : 'border-[#dee2e6] bg-white text-[#007bff]'"
          @click="go(page)"
        >
          {{ page }}
        </button>
      </li>

      <li v-if="(pages.at(-1) ?? 0) < lastPage - 1">
        <span class="inline-block min-w-9 rounded border border-[#dee2e6] bg-white px-3 py-1.5 text-[#666]">&hellip;</span>
      </li>
      <li v-if="(pages.at(-1) ?? 0) < lastPage">
        <button
          type="button"
          class="min-w-9 cursor-pointer rounded border border-[#dee2e6] bg-white px-3 py-1.5 text-[#007bff]"
          @click="go(lastPage)"
        >
          {{ lastPage }}
        </button>
      </li>

      <li>
        <button
          type="button"
          class="min-w-9 cursor-pointer rounded border border-[#dee2e6] bg-white px-3 py-1.5 text-[#007bff] disabled:cursor-not-allowed disabled:text-[#999]"
          :disabled="currentPage >= lastPage || disabled"
          aria-label="Next page"
          @click="go(currentPage + 1)"
        >
          &raquo;
        </button>
      </li>
    </ul>
  </nav>
</template>
