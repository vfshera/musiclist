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
    <div class="mini-cart">
      <div v-if="cart.beats.length" class="beat-cart pb-2">
        <h5 class="row ml-1 font-weight-bold">Beats ( {{ cart.beats.length }} )</h5>
        <hr>
        <div
          v-for="beat in cart.beats"
          :key="`beat-${beat.id}`"
          class="cart-item d-flex justify-content-center align-items-center mb-2"
        >
          <div class="cart-item-image col-md-2">
            <img
              style="height: 60px; width: 60px"
              :src="beat.cover"
              :alt="`${beat.title} Beat Cover`"
            >
          </div>
          <div class="cart-item-title col-md-4">{{ beat.title }}</div>
          <div class="cart-item-price col-md-3">
            <label class="sr-only" :for="`license-${beat.id}`">License</label>
            <select
              :id="`license-${beat.id}`"
              class="form-control"
              :value="beat.Purchase"
              @change="cart.setLicense(beat.id, ($event.target as HTMLSelectElement).value as 'BSC' | 'PRE' | 'UNL')"
            >
              <option v-for="license in licenses" :key="license.code" :value="license.code">
                {{ license.code }} — {{ license.label }}
              </option>
            </select>
          </div>
          <div class="remove-cart-item col-md-1">
            <button
              type="button"
              class="remove-cart-item__btn"
              :aria-label="`Remove ${beat.title} from cart`"
              @click="cart.removeBeat(beat.id)"
            >
              &times;
            </button>
          </div>
        </div>
      </div>

      <div v-if="cart.kits.length" class="kit-cart px-2">
        <h5 class="row ml-1 font-weight-bold">Drumkits ( {{ cart.kits.length }} )</h5>
        <hr>
        <div
          v-for="kit in cart.kits"
          :key="`kit-${kit.id}`"
          class="cart-item d-flex justify-content-center align-items-center mb-2"
        >
          <div class="cart-item-image col-md-2">
            <img
              style="height: 60px; width: 60px"
              :src="kit.image"
              :alt="`${kit.title} Kit Cover`"
            >
          </div>
          <div class="cart-item-title col-md-6">{{ kit.title }}</div>
          <div class="cart-item-price col-md-3">$ {{ kit.price }}</div>
          <div class="remove-cart-item col-md-1">
            <button
              type="button"
              class="remove-cart-item__btn"
              :aria-label="`Remove ${kit.title} from cart`"
              @click="cart.removeKit(kit.id)"
            >
              &times;
            </button>
          </div>
        </div>
      </div>

      <p v-if="cart.isEmpty" class="text-center my-3">Your cart is empty.</p>
    </div>

    <template #footer>
      <button type="button" class="btn btn-secondary" @click="open = false">
        Continue Shopping
      </button>
      <button
        type="button"
        class="btn btn-primary"
        :disabled="cart.isEmpty"
        @click="checkout"
      >
        Checkout
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.remove-cart-item {
  transform: scale(1.5);
  color: orangered;
  transition: 0.9ms ease-in-out;
}

.remove-cart-item:hover {
  transform: scale(2);
}

.remove-cart-item__btn {
  cursor: pointer;
  padding: 2px 8px;
  border: 0;
  background: transparent;
  border-radius: 50%;
  color: orangered;
  font-size: 1.25rem;
  line-height: 1;
}

.remove-cart-item__btn:hover {
  background-color: #8c8c8c11;
}
</style>
