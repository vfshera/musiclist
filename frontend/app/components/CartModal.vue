<script setup lang="ts">
const open = defineModel<boolean>("open", { required: true });

const cart = useCartStore();
const router = useRouter();

const licenses = [
  { code: "BSC", label: "Basic" },
  { code: "PRE", label: "Premium" },
  { code: "UNL", label: "Unlimited" },
] as const;

function checkout() {
  open.value = false;
  router.push("/checkout");
}
</script>

<template>
  <BaseModal v-model:open="open" title="Cart" size="lg">
    <div>
      <div v-if="cart.beats.length" class="pb-2">
        <h5 class="ml-1 text-[1.25rem] font-bold text-body">Beats ( {{ cart.beats.length }} )</h5>
        <hr class="my-3 border-0 border-t border-[#dee2e6]">
        <div
          v-for="beat in cart.beats"
          :key="`beat-${beat.id}`"
          class="mb-2 flex items-center justify-center gap-2 max-[767px]:flex-wrap"
        >
          <div class="w-[16.666%] max-[767px]:w-auto">
            <img
              class="h-[60px] w-[60px] object-cover"
              :src="beat.cover"
              :alt="`${beat.title} Beat Cover`"
            >
          </div>
          <div class="w-[33.333%] max-[767px]:w-auto max-[767px]:flex-1">{{ beat.title }}</div>
          <div class="w-[25%] max-[767px]:w-full">
            <label class="sr-only" :for="`license-${beat.id}`">License</label>
            <select
              :id="`license-${beat.id}`"
              class="block w-full rounded border border-[#ced4da] bg-white px-3 py-[0.375rem] text-base leading-normal text-[#495057] outline-none focus:border-[#80bdff]"
              :value="beat.Purchase"
              @change="cart.setLicense(beat.id, ($event.target as HTMLSelectElement).value as 'BSC' | 'PRE' | 'UNL')"
            >
              <option v-for="license in licenses" :key="license.code" :value="license.code">
                {{ license.code }} - {{ license.label }}
              </option>
            </select>
          </div>
          <div class="flex w-[8.333%] justify-center max-[767px]:w-auto">
            <button
              type="button"
              class="cursor-pointer rounded-full border-0 bg-transparent px-2 py-[2px] text-[1.25rem] leading-none text-accent transition-transform duration-75 hover:scale-125 hover:bg-[#8c8c8c11]"
              :aria-label="`Remove ${beat.title} from cart`"
              @click="cart.removeBeat(beat.id)"
            >
              &times;
            </button>
          </div>
        </div>
      </div>

      <div v-if="cart.kits.length" class="px-2">
        <h5 class="ml-1 text-[1.25rem] font-bold text-body">Drumkits ( {{ cart.kits.length }} )</h5>
        <hr class="my-3 border-0 border-t border-[#dee2e6]">
        <div
          v-for="kit in cart.kits"
          :key="`kit-${kit.id}`"
          class="mb-2 flex items-center justify-center gap-2 max-[767px]:flex-wrap"
        >
          <div class="w-[16.666%] max-[767px]:w-auto">
            <img
              class="h-[60px] w-[60px] object-cover"
              :src="kit.image"
              :alt="`${kit.title} Kit Cover`"
            >
          </div>
          <div class="w-[50%] max-[767px]:w-auto max-[767px]:flex-1">{{ kit.title }}</div>
          <div class="w-[25%] max-[767px]:w-auto">$ {{ kit.price }}</div>
          <div class="flex w-[8.333%] justify-center max-[767px]:w-auto">
            <button
              type="button"
              class="cursor-pointer rounded-full border-0 bg-transparent px-2 py-[2px] text-[1.25rem] leading-none text-accent transition-transform duration-75 hover:scale-125 hover:bg-[#8c8c8c11]"
              :aria-label="`Remove ${kit.title} from cart`"
              @click="cart.removeKit(kit.id)"
            >
              &times;
            </button>
          </div>
        </div>
      </div>

      <p v-if="cart.isEmpty" class="my-3 text-center text-body">Your cart is empty.</p>
    </div>

    <template #footer>
      <button
        type="button"
        class="cursor-pointer rounded border border-[#6c757d] bg-[#6c757d] px-3 py-[0.375rem] text-base text-white transition-colors hover:bg-[#5a6268]"
        @click="open = false"
      >
        Continue Shopping
      </button>
      <button
        type="button"
        class="cursor-pointer rounded border border-[#007bff] bg-[#007bff] px-3 py-[0.375rem] text-base text-white transition-colors hover:bg-[#0069d9] disabled:cursor-not-allowed disabled:opacity-65"
        :disabled="cart.isEmpty"
        @click="checkout"
      >
        Checkout
      </button>
    </template>
  </BaseModal>
</template>
