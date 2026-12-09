<script setup lang="ts">
const [model, modifiers] = defineModel<string | number>({
  set(value) {
    if (!modifiers.number) return value;

    const parsed = Number.parseFloat(String(value));
    return Number.isNaN(parsed) ? value : parsed;
  },
});

withDefaults(defineProps<{
  id: string;
  label: string;
  type?: string;
  name?: string;
  placeholder?: string;
  pattern?: string;
  title?: string;
  required?: boolean;
  min?: number | string;
  step?: number | string;
  multiline?: boolean;
  rows?: number;
}>(), {
  type: "text",
  rows: 2,
});

function updateValue(event: Event) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  model.value = target.value;
}
</script>

<template>
  <div class="relative mt-[10px] mb-4 w-[90vw] max-w-[600px] pt-[15px]">
    <textarea
      v-if="multiline"
      :id="id"
      :value="model"
      :name="name"
      :placeholder="placeholder"
      :rows="rows"
      :required="required"
      class="peer w-full border-0 border-b-2 border-[#9b9b9b] bg-transparent px-0 py-[7px] text-[1.3rem] text-[#152238] transition-[border-color] duration-200 placeholder:text-transparent focus:border-b-[3px] focus:pb-[6px] focus:font-bold focus:[border-image:linear-gradient(to_right,#152238,#5d8ee3)_1]"
      @input="updateValue"
    />
    <input
      v-else
      :id="id"
      :value="model"
      :type="type"
      :name="name"
      :placeholder="placeholder"
      :pattern="pattern"
      :title="title"
      :min="min"
      :step="step"
      :required="required"
      class="peer w-full border-0 border-b-2 border-[#9b9b9b] bg-transparent px-0 py-[7px] text-[1.3rem] text-[#152238] transition-[border-color] duration-200 placeholder:text-transparent focus:border-b-[3px] focus:pb-[6px] focus:font-bold focus:[border-image:linear-gradient(to_right,#152238,#5d8ee3)_1]"
      @input="updateValue"
    >
    <label
      :for="id"
      class="absolute top-0 left-0 block text-base text-[#9b9b9b] transition-all duration-200 peer-placeholder-shown:top-[20px] peer-placeholder-shown:cursor-text peer-placeholder-shown:text-[1.3rem] peer-focus:top-0 peer-focus:text-base peer-focus:font-bold peer-focus:text-[#4569a8]"
    >{{ label }}</label>
  </div>
</template>
