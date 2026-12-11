<script setup lang="ts">
import type { Beat, Drumkit, LicenseCode } from "#shared/types";

const open = defineModel<boolean>("open", { required: true });

const cart = useCartStore();
const catalog = useCatalog();
const router = useRouter();
const toast = useToast();

const LICENSE_LABELS: Record<LicenseCode, string> = {
  BSC: "Basic",
  PRE: "Premium",
  UNL: "Unlimited",
};

function amountFor(beat: Beat, code: LicenseCode): number | null {
  const variantAmount = beat.licenses?.[code]?.amount;
  if (typeof variantAmount === "number") return variantAmount;
  const fallback = catalog.priceFor(code)?.amount;
  return fallback != null ? Number(fallback) : null;
}

function licensesFor(beat: Beat) {
  return (Object.keys(LICENSE_LABELS) as LicenseCode[]).map(code => ({
    code,
    label: LICENSE_LABELS[code],
    amount: amountFor(beat, code),
  }));
}

function licenseLabel(beat: Beat, code: LicenseCode) {
  const label = LICENSE_LABELS[code];
  const amount = amountFor(beat, code);
  return amount != null ? `${label} — $${amount}` : label;
}

function beatPrice(beat: Beat) {
  if (!beat.isPaid) return "FREE";
  const amount = amountFor(beat, beat.Purchase);
  return amount != null ? `$${amount}` : "—";
}

const subtotalLabel = computed(() => `$${cart.subtotal.toFixed(2)}`);

async function updateLicense(beat: Beat, code: string) {
  try {
    await cart.setLicense(beat.id, code as LicenseCode);
  }
  catch (error) {
    toast.error(apiErrorMessage(error, "Could not change that license."));
  }
}

async function removeBeat(beat: Beat) {
  try {
    await cart.removeBeat(beat.id);
  }
  catch (error) {
    toast.error(apiErrorMessage(error, "Could not remove that beat."));
  }
}

async function removeKit(kit: Drumkit) {
  try {
    await cart.removeKit(kit.id);
  }
  catch (error) {
    toast.error(apiErrorMessage(error, "Could not remove that kit."));
  }
}

function checkout() {
  open.value = false;
  router.push("/checkout");
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Your crate"
    size="lg"
  >
    <div class="text-body">
      <div v-if="cart.beats.length">
        <div class="flex items-baseline justify-between gap-3">
          <h3 class="m-0 font-display text-2xl uppercase leading-none text-ink">
            Beats
          </h3>
          <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
            {{ cart.beats.length }} {{ cart.beats.length === 1 ? "license" : "licenses" }}
          </span>
        </div>

        <div class="mt-3 divide-y divide-ink/10 border-y border-ink/10">
          <div
            v-for="beat in cart.beats"
            :key="`beat-${beat.id}`"
            class="flex gap-3 py-3"
          >
            <img
              :src="beat.cover"
              :alt="`${beat.title} cover`"
              width="56"
              height="56"
              class="h-14 w-14 shrink-0 border border-ink/15 object-cover"
            >

            <div class="min-w-0 flex-1">
              <p class="m-0 font-semibold leading-tight text-ink">
                {{ beat.title }}
              </p>
              <p class="m-0 mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft">
                {{ beat.bpmkey }}
              </p>

              <div class="mt-2 flex flex-wrap items-center gap-2">
                <label
                  class="sr-only"
                  :for="`license-${beat.id}`"
                >License for {{ beat.title }}</label>
                <select
                  :id="`license-${beat.id}`"
                  class="h-9 border border-ink/25 bg-white px-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink focus-visible:outline-accent disabled:opacity-50"
                  :value="beat.Purchase"
                  :disabled="cart.pending"
                  @change="updateLicense(beat, ($event.target as HTMLSelectElement).value)"
                >
                  <option
                    v-for="license in licensesFor(beat)"
                    :key="license.code"
                    :value="license.code"
                  >
                    {{ licenseLabel(beat, license.code) }}
                  </option>
                </select>
                <span class="font-mono text-xs font-bold text-ink">{{ beatPrice(beat) }}</span>
              </div>
            </div>

            <button
              type="button"
              class="flex h-9 w-9 shrink-0 items-center justify-center self-start border border-transparent text-ink-soft transition-colors duration-150 hover:border-ink/20 hover:text-ink"
              :aria-label="`Remove ${beat.title} from crate`"
              :disabled="cart.pending"
              @click="removeBeat(beat)"
            >
              <Icon
                name="lucide:x"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="cart.kits.length"
        class="mt-6"
      >
        <div class="flex items-baseline justify-between gap-3">
          <h3 class="m-0 font-display text-2xl uppercase leading-none text-ink">
            Drumkits
          </h3>
          <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
            {{ cart.kits.length }} {{ cart.kits.length === 1 ? "kit" : "kits" }}
          </span>
        </div>

        <div class="mt-3 divide-y divide-ink/10 border-y border-ink/10">
          <div
            v-for="kit in cart.kits"
            :key="`kit-${kit.id}`"
            class="flex items-center gap-3 py-3"
          >
            <img
              :src="kit.image"
              :alt="`${kit.title} cover`"
              width="56"
              height="56"
              class="h-14 w-14 shrink-0 border border-ink/15 object-cover"
            >
            <div class="min-w-0 flex-1">
              <p class="m-0 font-semibold leading-tight text-ink">
                {{ kit.title }}
              </p>
              <p class="m-0 mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft">
                {{ kit.type }} kit
              </p>
            </div>
            <span class="font-mono text-xs font-bold text-ink">{{ kit.dprice }}</span>
            <button
              type="button"
              class="flex h-9 w-9 shrink-0 items-center justify-center border border-transparent text-ink-soft transition-colors duration-150 hover:border-ink/20 hover:text-ink"
              :aria-label="`Remove ${kit.title} from crate`"
              :disabled="cart.pending"
              @click="removeKit(kit)"
            >
              <Icon
                name="lucide:x"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="cart.isEmpty"
        class="border-y border-ink/10 py-10 text-center"
      >
        <p class="m-0 font-display text-3xl uppercase leading-none text-ink">
          The crate is empty.
        </p>
        <p class="mt-2 text-sm text-ink-soft">
          Preview a beat and add the license you need.
        </p>
        <div class="mt-5 flex flex-wrap justify-center gap-2">
          <NuxtLink
            to="/beats"
            class="inline-flex h-11 items-center border border-ink bg-ink px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-paper"
            @click="open = false"
          >
            Browse beats
          </NuxtLink>
          <NuxtLink
            to="/kits"
            class="inline-flex h-11 items-center border border-ink/30 px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink"
            @click="open = false"
          >
            Browse kits
          </NuxtLink>
        </div>
      </div>

      <div
        v-if="!cart.isEmpty"
        class="mt-5 flex items-end justify-between gap-4 border-t-2 border-ink/20 pt-4"
      >
        <div>
          <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Subtotal / USD
          </p>
          <p class="m-0 mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink-soft">
            Beat licenses and kits carry through to checkout.
          </p>
        </div>
        <p
          aria-live="polite"
          class="m-0 font-display text-[2.2rem] leading-none text-ink"
        >
          {{ subtotalLabel }}
        </p>
      </div>
    </div>

    <template #footer>
      <button
        type="button"
        class="h-11 cursor-pointer border border-ink/30 bg-white px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:border-ink"
        @click="open = false"
      >
        Keep browsing
      </button>
      <button
        type="button"
        class="h-11 cursor-pointer border border-ink bg-ink px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:bg-accent hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="cart.isEmpty"
        @click="checkout"
      >
        Checkout
      </button>
    </template>
  </BaseModal>
</template>
