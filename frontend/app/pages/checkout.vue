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
  <div class="checkout">
    <h2>Checkout</h2>

    <div v-if="!mounted" class="page-loading">
      <div class="lds-dual-ring" />
    </div>

    <EmptyState
      v-else-if="cart.isEmpty"
      title="Your cart is empty"
      message="Add a beat or a drumkit to get started."
    >
      <NuxtLink to="/tracks" class="btn btn-primary mr-2">Browse beats</NuxtLink>
      <NuxtLink to="/soundkits" class="btn btn-outline-primary">
        Browse drumkits
      </NuxtLink>
    </EmptyState>

    <template v-else>
      <div class="checkout-items">
        <section class="beat-busket">
          <h6 class="row ml-1 font-weight-bold">
            Beats ( {{ cart.beats.length }} )
          </h6>
          <hr>

          <div
            v-for="beat in cart.beats"
            :key="`beat-${beat.id}`"
            class="cart-item d-flex justify-content-center align-items-center mb-2"
          >
            <div class="cart-item-image col-md-2">
              <img
                :src="beat.cover"
                :alt="`${beat.title} Beat Cover`"
                height="60"
                width="60"
              >
            </div>
            <div class="cart-item-title col-md-7">{{ beat.title }}</div>
            <div class="cart-item-price col-md-2">{{ beat.Purchase }}</div>
            <div class="cart-item-remove col-md-1">
              <button
                type="button"
                class="remove-btn"
                :aria-label="`Remove ${beat.title} from cart`"
                @click="cart.removeBeat(beat.id)"
              >
                <i class="ti-trash" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p v-if="!cart.beats.length" class="empty-column">
            No beats in the cart.
          </p>
        </section>

        <section class="kit-busket">
          <h6 class="row ml-1 font-weight-bold">
            Drumkits ( {{ cart.kits.length }} )
          </h6>
          <hr>

          <div
            v-for="kit in cart.kits"
            :key="`kit-${kit.id}`"
            class="cart-item d-flex justify-content-center align-items-center mb-2"
          >
            <div class="cart-item-image col-md-2">
              <img
                :src="kit.image"
                :alt="`${kit.title} Drumkit Cover`"
                height="60"
                width="60"
              >
            </div>
            <div class="cart-item-title col-md-7">{{ kit.title }}</div>
            <div class="cart-item-price col-md-2">$ {{ kit.price }}</div>
            <div class="cart-item-remove col-md-1">
              <button
                type="button"
                class="remove-btn"
                :aria-label="`Remove ${kit.title} from cart`"
                @click="cart.removeKit(kit.id)"
              >
                <i class="ti-trash" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p v-if="!cart.kits.length" class="empty-column">
            No drumkits in the cart.
          </p>
        </section>
      </div>

      <div class="checkout-footer">
        <div class="checkout-total">
          <span>Drumkit subtotal</span>
          <strong>$ {{ cart.kitTotal.toFixed(2) }}</strong>
        </div>

        <div class="checkout-actions">
          <NuxtLink to="/tracks" class="btn btn-outline-secondary">
            Continue shopping
          </NuxtLink>
          <button type="button" class="btn btn-primary" disabled>
            Pay
          </button>
        </div>

        <p class="checkout-note">
          Payments are not connected in this preview. Your cart is saved in
          this browser.
        </p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.checkout {
  margin-top: 70px;
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 15px 2rem;
}

.checkout h2 {
  margin-top: 1rem;
}

.checkout-items {
  margin-top: 20px;
  min-height: 60vh;
  width: 75%;
  display: flex;
  justify-content: space-between;
  padding: 5px;
}

.beat-busket,
.kit-busket {
  width: 50%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.kit-busket {
  border-left: 1px #11111122 solid;
  padding-left: 1rem;
}

.cart-item {
  margin: 0;
  padding: 0.25rem 0;
}

.cart-item-image img {
  height: 60px;
  width: 60px;
  object-fit: cover;
}

.cart-item-title {
  overflow-wrap: anywhere;
}

.cart-item-price {
  font-weight: 600;
  text-align: center;
}

.remove-btn {
  border: 0;
  background: transparent;
  color: orangered;
  cursor: pointer;
  font-size: 1rem;
}

.remove-btn:hover {
  color: #b32d00;
}

.empty-column {
  color: #868686;
  font-size: 0.9rem;
  padding-top: 0.5rem;
}

.checkout-footer {
  width: 75%;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  border-top: 1px #11111122 solid;
  padding-top: 1rem;
}

.checkout-total {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 1rem;
  font-size: 1.1rem;
}

.checkout-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.checkout-note {
  text-align: right;
  color: #868686;
  font-size: 0.85rem;
  margin: 0;
}

@media (max-width: 1024px) {
  .checkout-items,
  .checkout-footer {
    width: 92%;
  }
}

@media (max-width: 760px) {
  .checkout {
    margin-top: 56px;
  }

  .checkout-items {
    flex-direction: column;
    gap: 1.5rem;
  }

  .beat-busket,
  .kit-busket {
    width: 100%;
  }

  .kit-busket {
    border-left: 0;
    border-top: 1px #11111122 solid;
    padding-left: 0;
    padding-top: 1rem;
  }

  .checkout-items,
  .checkout-footer {
    width: 100%;
  }
}
</style>
