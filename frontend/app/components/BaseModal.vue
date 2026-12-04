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

const dialogClass = computed(() => ({
  "modal-dialog-centered": true,
  "modal-sm": props.size === "sm",
  "modal-lg": props.size === "lg",
}));

let previousActive: HTMLElement | null = null;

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

  document.body.classList.toggle("modal-open", isOpen);

  if (isOpen) {
    previousActive = document.activeElement as HTMLElement | null;
  }
  else {
    previousActive?.focus?.();
    previousActive = null;
  }
});

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.classList.remove("modal-open");
});
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop show" />
    <div
      v-if="open"
      class="modal show"
      style="display: block"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click="onBackdrop"
    >
      <div class="modal-dialog" :class="dialogClass" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h4 v-if="title" class="modal-title">{{ title }}</h4>
            <button
              type="button"
              class="close"
              aria-label="Close"
              @click="close"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="modal-footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
