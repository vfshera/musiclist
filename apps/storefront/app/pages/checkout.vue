<script setup lang="ts">
import type { Beat, LicenseCode } from "#shared/types";

definePageMeta({
  name: "checkout",
  layout: "default",
});

useSeo(
  "Checkout",
  "Review your Musiclist crate. Beat licenses and drumkits are saved in this browser while payments are not connected.",
);

const cart = useCartStore();
const catalog = useCatalog();
const mounted = useMounted();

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
  const amount = amountFor(beat, beat.Purchase);
  return amount != null ? `$${amount}` : "—";
}

const beatTotal = computed(() =>
  cart.beats.reduce((total, beat) => {
    if (!beat.isPaid) return total;
    return total + (amountFor(beat, beat.Purchase) ?? 0);
  }, 0),
);

const subtotal = computed(() => beatTotal.value + cart.kitTotal);
const subtotalLabel = computed(() => `$${subtotal.value.toFixed(2)}`);
</script>

<template>
  <div class="min-h-screen bg-ink pb-20 pt-[60px] text-paper">
    <StoreContainer class="py-10 md:py-16">
      <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
        <NuxtLink to="/" class="transition-colors duration-150 hover:text-paper">Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">Checkout</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div>
          <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
            Your crate / review
          </p>
          <h1 class="mt-3 font-display text-[clamp(3rem,7vw,5.6rem)] uppercase leading-[0.88] text-paper">
            Ready when<br>
            you are.
          </h1>
        </div>
        <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65 lg:pb-1">
          Review the licenses and kits in your crate before checkout. Payments are not connected in this preview, but your selection is saved in this browser.
        </p>
      </div>

      <div v-if="!mounted" class="py-24 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-smoke" aria-label="Loading crate">
        Loading your crate…
      </div>

      <div v-else-if="cart.isEmpty" class="border-b border-white/12 py-16 md:py-24">
        <p class="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
          Nothing in the crate
        </p>
        <h2 class="mt-3 font-display text-[clamp(2.4rem,6vw,4.5rem)] uppercase leading-[0.9] text-paper">
          The crate is empty.
        </h2>
        <p class="mt-4 max-w-[40ch] text-sm leading-relaxed text-paper/65">
          Add a beat license or a drumkit, then come back here to review it.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <NuxtLink
            to="/beats"
            class="inline-flex h-12 items-center gap-2 bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:bg-paper"
          >
            Browse beats
            <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink
            to="/kits"
            class="inline-flex h-12 items-center gap-2 border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            Browse drumkits
          </NuxtLink>
        </div>
      </div>

      <div v-else class="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-12">
        <div class="min-w-0">
          <section aria-labelledby="checkout-beats">
            <div class="flex items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">01</p>
                <h2 id="checkout-beats" class="mt-2 font-display text-[2rem] uppercase leading-none text-paper md:text-[2.6rem]">
                  Beat licenses
                </h2>
              </div>
              <p class="m-0 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                {{ cart.beats.length }} {{ cart.beats.length === 1 ? "license" : "licenses" }}
              </p>
            </div>

            <div v-if="cart.beats.length" class="divide-y divide-white/10 border-b border-white/10">
              <div
                v-for="beat in cart.beats"
                :key="`beat-${beat.id}`"
                class="grid gap-4 py-5 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-start"
              >
                <img
                  :src="beat.cover"
                  :alt="`${beat.title} cover`"
                  width="72"
                  height="72"
                  class="h-[72px] w-[72px] border border-white/15 object-cover"
                  loading="lazy"
                >

                <div class="min-w-0">
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div class="min-w-0">
                      <p class="m-0 font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                        Beat license
                      </p>
                      <NuxtLink
                        :to="`/beats/${beat.handle ?? beat.id}`"
                        class="mt-1 block truncate text-base font-semibold text-paper no-underline transition-colors duration-150 hover:text-accent"
                      >
                        {{ beat.title }}
                      </NuxtLink>
                      <p class="m-0 mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-paper/55">
                        {{ beat.bpmkey }}
                      </p>
                    </div>

                    <div class="text-left sm:text-right">
                      <p class="m-0 font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">Price</p>
                      <p class="m-0 mt-1 font-mono text-sm font-semibold text-paper">{{ beatPrice(beat) }}</p>
                    </div>
                  </div>

                  <div class="mt-4 flex flex-wrap items-end justify-between gap-3">
                    <label class="block min-w-[220px] flex-1 max-w-[320px]">
                      <span class="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                        License
                      </span>
                      <select
                        :value="beat.Purchase"
                        class="h-11 w-full appearance-none border border-white/20 bg-ink-2 px-3 pr-9 font-mono text-[10px] uppercase tracking-[0.06em] text-paper focus-visible:outline-accent"
                        @change="cart.setLicense(beat.id, ($event.target as HTMLSelectElement).value as LicenseCode)"
                      >
                        <option v-for="license in licensesFor(beat)" :key="license.code" :value="license.code">
                          {{ licenseLabel(beat, license.code) }}
                        </option>
                      </select>
                    </label>

                    <button
                      type="button"
                      class="inline-flex h-11 items-center gap-2 border border-white/15 px-3 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/70 transition-colors duration-150 hover:border-accent hover:text-accent"
                      :aria-label="`Remove ${beat.title} from crate`"
                      @click="cart.removeBeat(beat.id)"
                    >
                      <Icon name="lucide:x" class="size-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <p v-else class="m-0 border-b border-white/10 py-8 text-sm text-paper/60">
              No beat licenses in the crate.
              <NuxtLink to="/beats" class="text-paper underline decoration-accent/60 underline-offset-4 hover:text-accent">Browse beats</NuxtLink>.
            </p>
          </section>

          <section aria-labelledby="checkout-kits" class="mt-10">
            <div class="flex items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">02</p>
                <h2 id="checkout-kits" class="mt-2 font-display text-[2rem] uppercase leading-none text-paper md:text-[2.6rem]">
                  Drumkits
                </h2>
              </div>
              <p class="m-0 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                {{ cart.kits.length }} {{ cart.kits.length === 1 ? "kit" : "kits" }}
              </p>
            </div>

            <div v-if="cart.kits.length" class="divide-y divide-white/10 border-b border-white/10">
              <div
                v-for="kit in cart.kits"
                :key="`kit-${kit.id}`"
                class="grid gap-4 py-5 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center"
              >
                <img
                  :src="kit.image"
                  :alt="`${kit.title} cover`"
                  width="72"
                  height="72"
                  class="h-[72px] w-[72px] border border-white/15 object-cover"
                  loading="lazy"
                >

                <div class="min-w-0">
                  <p class="m-0 font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                    {{ kit.type }} kit
                  </p>
                  <NuxtLink
                    :to="`/kits/${kit.handle ?? kit.id}`"
                    class="mt-1 block truncate text-base font-semibold text-paper no-underline transition-colors duration-150 hover:text-accent"
                  >
                    {{ kit.title }}
                  </NuxtLink>
                  <p class="m-0 mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-paper/55">
                    Drumkit pack
                  </p>
                </div>

                <div class="flex items-center justify-between gap-4 sm:justify-end">
                  <p class="m-0 font-mono text-sm font-semibold text-paper">{{ kit.dprice }}</p>
                  <button
                    type="button"
                    class="inline-flex h-11 items-center gap-2 border border-white/15 px-3 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/70 transition-colors duration-150 hover:border-accent hover:text-accent"
                    :aria-label="`Remove ${kit.title} from crate`"
                    @click="cart.removeKit(kit.id)"
                  >
                    <Icon name="lucide:x" class="size-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <p v-else class="m-0 border-b border-white/10 py-8 text-sm text-paper/60">
              No drumkits in the crate.
              <NuxtLink to="/kits" class="text-paper underline decoration-accent/60 underline-offset-4 hover:text-accent">Browse drumkits</NuxtLink>.
            </p>
          </section>
        </div>

        <aside class="lg:pt-2">
          <div class="border border-white/15 bg-ink-2 p-5 md:p-6 lg:sticky lg:top-[84px]">
            <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
              Summary
            </p>
            <h2 class="mt-3 font-display text-[2.2rem] uppercase leading-none text-paper">
              Crate total
            </h2>

            <dl class="mt-6 space-y-0 border-t border-white/15">
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">Beat licenses</dt>
                <dd class="m-0 font-mono text-sm text-paper">{{ cart.beats.length }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">Drumkits</dt>
                <dd class="m-0 font-mono text-sm text-paper">{{ cart.kits.length }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">Subtotal / USD</dt>
                <dd class="m-0 font-display text-[2rem] leading-none text-paper">{{ subtotalLabel }}</dd>
              </div>
            </dl>

            <p class="mt-4 text-[13px] leading-relaxed text-paper/60">
              License selections made here are saved in your crate. Payments are not connected in this preview.
            </p>

            <div class="mt-6 flex flex-col gap-3">
              <button
                type="button"
                class="inline-flex h-12 w-full cursor-not-allowed items-center justify-center bg-accent/45 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/70"
                disabled
                aria-disabled="true"
                title="Payments are not connected in this preview"
              >
                Payment unavailable
              </button>
              <NuxtLink
                to="/beats"
                class="inline-flex h-12 w-full items-center justify-center border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
              >
                Continue browsing beats
              </NuxtLink>
            </div>

            <p class="mt-5 border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-smoke">
              Need rights details?
              <NuxtLink to="/terms-and-conditions" class="text-paper underline decoration-accent/60 underline-offset-4 hover:text-accent">
                Read license terms
              </NuxtLink>
            </p>
          </div>
        </aside>
      </div>
    </StoreContainer>
  </div>
</template>
