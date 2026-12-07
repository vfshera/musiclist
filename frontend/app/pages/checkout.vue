<script setup lang="ts">
definePageMeta({
  name: "checkout",
  layout: "default",
});

useSeo("Checkout");

const cart = useCartStore();
const mounted = useMounted();
</script>

<template>
  <div class="mt-[70px] flex min-h-[65vh] flex-col items-center px-[15px] pb-8">
    <h2 class="mt-4 text-[2rem] font-bold text-body">Checkout</h2>

    <div v-if="!mounted" class="flex justify-center p-12">
      <div class="h-16 w-16 animate-spin rounded-full border-[6px] border-accent border-y-transparent" aria-label="Loading" />
    </div>

    <EmptyState
      v-else-if="cart.isEmpty"
      title="Your cart is empty"
      message="Add a beat or a drumkit to get started."
    >
      <NuxtLink to="/tracks" class="mr-2 inline-block rounded bg-[#007bff] px-4 py-2 text-white no-underline hover:bg-[#0069d9]">Browse beats</NuxtLink>
      <NuxtLink to="/soundkits" class="inline-block rounded border border-[#007bff] px-4 py-2 text-[#007bff] no-underline hover:bg-[#007bff] hover:text-white">
        Browse drumkits
      </NuxtLink>
    </EmptyState>

    <template v-else>
      <div class="mt-5 flex min-h-[60vh] w-3/4 justify-between p-[5px] max-[900px]:w-full max-[900px]:flex-col">
        <section class="flex min-h-full w-1/2 flex-col max-[900px]:w-full">
          <h6 class="ml-1 text-base font-bold text-body">
            Beats ( {{ cart.beats.length }} )
          </h6>
          <hr class="my-3 border-0 border-t border-[#dee2e6]">

          <div
            v-for="beat in cart.beats"
            :key="`beat-${beat.id}`"
            class="mb-2 flex items-center justify-center gap-2 px-1 py-1 max-[767px]:flex-wrap"
          >
            <div class="w-[16.666%] max-[767px]:w-auto">
              <img
                :src="beat.cover"
                :alt="`${beat.title} Beat Cover`"
                height="60"
                width="60"
                class="h-[60px] w-[60px] object-cover"
              >
            </div>
            <div class="w-[58.333%] max-[767px]:flex-1">{{ beat.title }}</div>
            <div class="w-[16.666%] max-[767px]:w-auto">{{ beat.Purchase }}</div>
            <div class="w-[8.333%] max-[767px]:w-auto">
              <button
                type="button"
                class="cursor-pointer border-0 bg-transparent text-[#dc3545] hover:text-[#a71d2a]"
                :aria-label="`Remove ${beat.title} from cart`"
                @click="cart.removeBeat(beat.id)"
              >
                <Icon name="lucide:trash-2" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p v-if="!cart.beats.length" class="py-4 text-sm text-ink-soft">
            No beats in the cart.
          </p>
        </section>

        <section class="flex min-h-full w-1/2 flex-col border-l border-[#11111122] pl-4 max-[900px]:mt-6 max-[900px]:w-full max-[900px]:border-l-0 max-[900px]:border-t max-[900px]:pt-4 max-[900px]:pl-0">
          <h6 class="ml-1 text-base font-bold text-body">
            Drumkits ( {{ cart.kits.length }} )
          </h6>
          <hr class="my-3 border-0 border-t border-[#dee2e6]">

          <div
            v-for="kit in cart.kits"
            :key="`kit-${kit.id}`"
            class="mb-2 flex items-center justify-center gap-2 px-1 py-1 max-[767px]:flex-wrap"
          >
            <div class="w-[16.666%] max-[767px]:w-auto">
              <img
                :src="kit.image"
                :alt="`${kit.title} Drumkit Cover`"
                height="60"
                width="60"
                class="h-[60px] w-[60px] object-cover"
              >
            </div>
            <div class="w-[58.333%] max-[767px]:flex-1">{{ kit.title }}</div>
            <div class="w-[16.666%] max-[767px]:w-auto">$ {{ kit.price }}</div>
            <div class="w-[8.333%] max-[767px]:w-auto">
              <button
                type="button"
                class="cursor-pointer border-0 bg-transparent text-[#dc3545] hover:text-[#a71d2a]"
                :aria-label="`Remove ${kit.title} from cart`"
                @click="cart.removeKit(kit.id)"
              >
                <Icon name="lucide:trash-2" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p v-if="!cart.kits.length" class="py-4 text-sm text-ink-soft">
            No drumkits in the cart.
          </p>
        </section>
      </div>

      <div class="mt-6 flex w-3/4 flex-col items-end gap-3 max-[900px]:w-full">
        <div class="flex w-full max-w-[320px] items-center justify-between text-body">
          <span>Drumkit subtotal</span>
          <strong>$ {{ cart.kitTotal.toFixed(2) }}</strong>
        </div>

        <div class="flex gap-2">
          <NuxtLink to="/tracks" class="inline-block rounded border border-[#6c757d] px-4 py-2 text-[#6c757d] no-underline hover:bg-[#6c757d] hover:text-white">
            Continue shopping
          </NuxtLink>
          <button type="button" class="cursor-not-allowed rounded border border-[#007bff] bg-[#007bff] px-4 py-2 text-white opacity-65" disabled>
            Pay
          </button>
        </div>

        <p class="m-0 text-sm text-ink-soft">
          Payments are not connected in this preview. Your cart is saved in
          this browser.
        </p>
      </div>
    </template>
  </div>
</template>
