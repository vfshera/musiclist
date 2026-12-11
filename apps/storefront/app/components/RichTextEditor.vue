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
  <div class="rounded border border-[#ced4da] bg-white">
    <div
      class="flex flex-wrap gap-1 border-b border-[#e5e5e5] bg-[#fafafa] p-[0.4rem]"
      role="toolbar"
      aria-label="Text formatting"
    >
      <button
        v-for="button in buttons"
        :key="button.title"
        type="button"
        class="h-8 min-w-[34px] cursor-pointer rounded border border-transparent bg-transparent px-1 font-semibold hover:border-accent hover:bg-[#ffe6dc] hover:text-[#b33200]"
        :class="{ 'border-accent bg-[#ffe6dc] text-[#b33200]': button.active }"
        :title="button.title"
        :aria-label="button.title"
        :aria-pressed="button.active"
        @click="button.run"
      >
        {{ button.label }}
      </button>
      <button
        type="button"
        class="h-8 min-w-[34px] cursor-pointer rounded border border-transparent bg-transparent px-1 font-semibold hover:border-accent hover:bg-[#ffe6dc] hover:text-[#b33200]"
        title="Clear formatting"
        aria-label="Clear formatting"
        @click="editor?.chain().focus().unsetAllMarks().clearNodes().run()"
      >
        ⌫
      </button>
    </div>

    <EditorContent
      :editor="editor"
      class="min-h-[220px] max-h-[420px] overflow-y-auto"
    />
  </div>
</template>

<style scoped>
/* scoped-exception: tiptap editor content */
.rich-text-editor__content {
  min-height: 220px;
  padding: 0.75rem 1rem;
  outline: none;
}

.rich-text-editor__content p {
  margin-bottom: 0.75rem;
}

.rich-text-editor__content blockquote {
  border-left: 3px solid var(--color-accent);
  padding-left: 1rem;
  color: #555;
}
</style>
