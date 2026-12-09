export interface PaginationState {
  current_page: number;
  last_page: number;
}

export function usePagination(state: MaybeRefOrGetter<PaginationState>) {
  const pages = computed(() => {
    const { current_page, last_page } = toValue(state);
    const windowSize = 2;
    const start = Math.max(1, current_page - windowSize);
    const end = Math.min(last_page, current_page + windowSize);
    const list: number[] = [];

    for (let page = start; page <= end; page += 1) list.push(page);

    return list;
  });

  const canPrev = computed(() => toValue(state).current_page > 1);
  const canNext = computed(
    () => toValue(state).current_page < toValue(state).last_page,
  );

  return { pages, canPrev, canNext };
}
