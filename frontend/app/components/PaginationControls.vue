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
  <nav v-if="lastPage > 1" class="pagination-wrap" aria-label="Pagination">
    <ul class="pagination justify-content-center">
      <li class="page-item" :class="{ disabled: currentPage <= 1 || disabled }">
        <button
          type="button"
          class="page-link"
          aria-label="Previous page"
          @click="go(currentPage - 1)"
        >
          &laquo;
        </button>
      </li>

      <li v-if="pages[0] !== undefined && pages[0] > 1" class="page-item">
        <button type="button" class="page-link" @click="go(1)">1</button>
      </li>
      <li v-if="pages[0] !== undefined && pages[0] > 2" class="page-item disabled">
        <span class="page-link">&hellip;</span>
      </li>

      <li
        v-for="page in pages"
        :key="page"
        class="page-item"
        :class="{ active: page === currentPage }"
      >
        <button type="button" class="page-link" @click="go(page)">
          {{ page }}
        </button>
      </li>

      <li
        v-if="(pages.at(-1) ?? 0) < lastPage - 1"
        class="page-item disabled"
      >
        <span class="page-link">&hellip;</span>
      </li>
      <li
        v-if="(pages.at(-1) ?? 0) < lastPage"
        class="page-item"
      >
        <button type="button" class="page-link" @click="go(lastPage)">
          {{ lastPage }}
        </button>
      </li>

      <li
        class="page-item"
        :class="{ disabled: currentPage >= lastPage || disabled }"
      >
        <button
          type="button"
          class="page-link"
          aria-label="Next page"
          @click="go(currentPage + 1)"
        >
          &raquo;
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.pagination-wrap {
  margin-top: 1.5rem;
}

.page-link {
  cursor: pointer;
}

.page-item.disabled .page-link {
  cursor: not-allowed;
}
</style>
