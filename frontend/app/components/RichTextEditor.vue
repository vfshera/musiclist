<script setup lang="ts">
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/vue-3";

const model = defineModel<string>({ default: "" });

const editor = useEditor({
  content: model.value,
  extensions: [StarterKit],
  editorProps: {
    attributes: {
      class: "rich-text-editor__content",
    },
  },
  onUpdate: ({ editor: instance }) => {
    model.value = instance.getHTML();
  },
});

watch(model, (value) => {
  if (!editor.value) return;
  if (editor.value.getHTML() === value) return;
  editor.value.commands.setContent(value, { emitUpdate: false });
});

onBeforeUnmount(() => editor.value?.destroy());

const buttons = computed(() => {
  const instance = editor.value;
  if (!instance) return [];

  return [
    {
      label: "B",
      title: "Bold",
      active: instance.isActive("bold"),
      run: () => instance.chain().focus().toggleBold().run(),
    },
    {
      label: "I",
      title: "Italic",
      active: instance.isActive("italic"),
      run: () => instance.chain().focus().toggleItalic().run(),
    },
    {
      label: "H2",
      title: "Heading",
      active: instance.isActive("heading", { level: 2 }),
      run: () => instance.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: "H3",
      title: "Subheading",
      active: instance.isActive("heading", { level: 3 }),
      run: () => instance.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      label: "•",
      title: "Bullet list",
      active: instance.isActive("bulletList"),
      run: () => instance.chain().focus().toggleBulletList().run(),
    },
    {
      label: "1.",
      title: "Numbered list",
      active: instance.isActive("orderedList"),
      run: () => instance.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "❝",
      title: "Quote",
      active: instance.isActive("blockquote"),
      run: () => instance.chain().focus().toggleBlockquote().run(),
    },
  ];
});
</script>

<template>
  <div class="rich-text-editor">
    <div class="rich-text-editor__toolbar" role="toolbar" aria-label="Text formatting">
      <button
        v-for="button in buttons"
        :key="button.title"
        type="button"
        class="rich-text-editor__button"
        :class="{ 'is-active': button.active }"
        :title="button.title"
        :aria-label="button.title"
        :aria-pressed="button.active"
        @click="button.run"
      >
        {{ button.label }}
      </button>
      <button
        type="button"
        class="rich-text-editor__button"
        title="Clear formatting"
        aria-label="Clear formatting"
        @click="editor?.chain().focus().unsetAllMarks().clearNodes().run()"
      >
        ⌫
      </button>
    </div>

    <EditorContent :editor="editor" class="rich-text-editor__body" />
  </div>
</template>

<style scoped>
.rich-text-editor {
  border: 1px solid #ced4da;
  border-radius: 4px;
  background: #fff;
}

.rich-text-editor__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  padding: 0.4rem;
  border-bottom: 1px solid #e5e5e5;
  background: #fafafa;
}

.rich-text-editor__button {
  border: 1px solid transparent;
  background: transparent;
  min-width: 34px;
  height: 32px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
}

.rich-text-editor__button:hover,
.rich-text-editor__button.is-active {
  background: #ffe6dc;
  border-color: #ff4500;
  color: #b33200;
}

.rich-text-editor__body {
  min-height: 220px;
  max-height: 420px;
  overflow-y: auto;
}

.rich-text-editor__body :deep(.rich-text-editor__content) {
  min-height: 220px;
  padding: 0.75rem 1rem;
  outline: none;
}

.rich-text-editor__body :deep(.rich-text-editor__content p) {
  margin-bottom: 0.75rem;
}

.rich-text-editor__body :deep(.rich-text-editor__content blockquote) {
  border-left: 3px solid #ff4500;
  padding-left: 1rem;
  color: #555;
}
</style>
