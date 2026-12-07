<script setup lang="ts">
const open = defineModel<boolean>("open", { required: true });

const props = withDefaults(
  defineProps<{
    title?: string;
    size?: "sm" | "md" | "lg";
    closeOnBackdrop?: boolean;
  }>(),
  {
    title: undefined,
    size: "md",
    closeOnBackdrop: true,
  },
);

const panelClass = computed(() => {
  if (props.size === "sm") return "max-w-[300px]";
  if (props.size === "lg") return "max-w-[800px]";
  return "max-w-[500px]";
});

let previousActive: HTMLElement | null = null;
let previousOverflow = "";

function close() {
  open.value = false;
}

function onBackdrop(event: MouseEvent) {
  if (!props.closeOnBackdrop) return;
  if (event.target === event.currentTarget) close();
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && open.value) {
    event.stopPropagation();
    close();
  }
}

watch(open, (isOpen) => {
  if (!import.meta.client) return;

  if (isOpen) {
    previousActive = document.activeElement as HTMLElement | null;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  else {
    document.body.style.overflow = previousOverflow;
    previousActive?.focus?.();
    previousActive = null;
  }
});

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = previousOverflow;
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[1040] bg-black/50"
      aria-hidden="true"
    />
    <div
      v-if="open"
      class="fixed inset-0 z-[1050] overflow-x-hidden overflow-y-auto outline-none"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click="onBackdrop"
    >
      <div
        class="pointer-events-none mx-auto flex min-h-[calc(100%-3.5rem)] w-full items-center px-4 py-7"
        :class="panelClass"
      >
        <div class="pointer-events-auto relative flex w-full flex-col rounded-[0.3rem] border border-black/20 bg-white bg-clip-padding shadow-[0_0.5rem_1rem_rgba(0,0,0,0.5)] outline-none">
          <div class="flex items-start justify-between rounded-t-[calc(0.3rem-1px)] border-b border-[#dee2e6] px-4 py-4">
            <h4 v-if="title" class="m-0 text-[1.5rem] leading-[1.5] font-medium text-body">
              {{ title }}
            </h4>
            <button
              type="button"
              class="-my-4 -mr-4 ml-auto cursor-pointer border-0 bg-transparent px-4 py-4 text-[1.5rem] leading-none font-bold text-black opacity-50 hover:opacity-75"
              aria-label="Close"
              @click="close"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="relative flex-auto p-4">
            <slot />
          </div>
          <div
            v-if="$slots.footer"
            class="flex flex-wrap items-center justify-end gap-2 rounded-b-[calc(0.3rem-1px)] border-t border-[#dee2e6] p-3"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
