<script setup lang="ts">
import type { StorefrontOrder } from "#shared/types";

definePageMeta({
  name: "orderConfirmation",
  layout: "default",
});

const route = useRoute();
const id = computed(() => String(route.params.id ?? ""));

const { data: order, error } = await useFetch<StorefrontOrder>(
  () => `/api/orders/${encodeURIComponent(id.value)}`,
  { key: "order-confirmation", watch: [id] },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 404,
    statusMessage: error.value.statusMessage ?? "Order not found",
  });
}

const orderNumber = computed(() =>
  order.value ? `ML-${String(order.value.display_id).padStart(5, "0")}` : "ML",
);

const placedAt = computed(() => {
  if (!order.value?.created_at) return "";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(order.value.created_at));
});

const statusLabel = computed(() => {
  switch (order.value?.status) {
    case "completed":
      return "Completed";
    case "canceled":
      return "Canceled";
    default:
      return "Confirmed";
  }
});

const currency = computed(() =>
  (order.value?.currency_code ?? "usd").toUpperCase(),
);

function money(amount: number | null | undefined): string {
  return `$${Number(amount ?? 0).toFixed(2)}`;
}

useSeoMeta({
  title: () => `Order ${orderNumber.value} — Musiclist`,
  description: () => "Your Musiclist order confirmation.",
  robots: "noindex",
});
</script>

<template>
  <div class="min-h-screen bg-ink pb-20 pt-[60px] text-paper">
    <StoreContainer
      v-if="order"
      class="py-10 md:py-16"
    >
      <nav
        aria-label="Breadcrumb"
        class="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke"
      >
        <NuxtLink
          to="/"
          class="transition-colors duration-150 hover:text-paper"
        >Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink
          to="/beats"
          class="transition-colors duration-150 hover:text-paper"
        >Beats</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">Order {{ orderNumber }}</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div>
          <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
            Order {{ orderNumber }} / {{ statusLabel }}
          </p>
          <h1 class="mt-3 font-display text-[clamp(3rem,7vw,5.6rem)] uppercase leading-[0.88] text-paper">
            Order<br>
            confirmed.
          </h1>
        </div>
        <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65 lg:pb-1">
          Thanks for the support. Your order is attached to
          <span class="text-paper">{{ order.email }}</span>. Keep this page link — it is the guest credential for this order.
        </p>
      </div>

      <div class="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-12">
        <div class="min-w-0">
          <section aria-labelledby="order-items">
            <div class="flex items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">
                  01
                </p>
                <h2
                  id="order-items"
                  class="mt-2 font-display text-[2rem] uppercase leading-none text-paper md:text-[2.6rem]"
                >
                  In this order
                </h2>
              </div>
              <p class="m-0 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                {{ order.items.length }} {{ order.items.length === 1 ? "item" : "items" }}
              </p>
            </div>

            <div class="divide-y divide-white/10 border-b border-white/10">
              <div
                v-for="item in order.items"
                :key="item.id"
                class="grid gap-4 py-5 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center"
              >
                <img
                  v-if="item.thumbnail"
                  :src="item.thumbnail"
                  :alt="`${item.product_title ?? item.title} cover`"
                  width="72"
                  height="72"
                  class="h-[72px] w-[72px] border border-white/15 object-cover"
                  loading="lazy"
                >
                <div
                  v-else
                  class="h-[72px] w-[72px] border border-white/15 bg-ink-2"
                  aria-hidden="true"
                />

                <div class="min-w-0">
                  <p class="m-0 font-mono text-[8px] uppercase tracking-[0.14em] text-smoke">
                    {{ item.variant_title ?? "Digital download" }}
                  </p>
                  <NuxtLink
                    v-if="item.product_handle"
                    :to="item.product_type === 'Drumkit' ? `/kits/${item.product_handle}` : `/beats/${item.product_handle}`"
                    class="mt-1 block truncate text-base font-semibold text-paper no-underline transition-colors duration-150 hover:text-accent"
                  >
                    {{ item.product_title ?? item.title }}
                  </NuxtLink>
                  <p
                    v-else
                    class="mt-1 truncate text-base font-semibold text-paper"
                  >
                    {{ item.product_title ?? item.title }}
                  </p>
                  <p class="m-0 mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-paper/55">
                    Quantity {{ item.quantity }}
                  </p>
                </div>

                <div class="flex items-center justify-between gap-4 sm:justify-end">
                  <p class="m-0 font-mono text-sm font-semibold text-paper">
                    {{ money(item.total) }}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section class="mt-8 border border-white/15 bg-ink-2 p-5 md:p-6">
            <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
              Digital delivery
            </p>
            <p class="mt-3 text-sm leading-relaxed text-paper/70">
              Every item in this order is delivered digitally. Keep this confirmation link — the order number and your checkout email are what identify the purchase.
            </p>
          </section>
        </div>

        <aside class="lg:pt-2">
          <div class="border border-white/15 bg-ink-2 p-5 md:p-6 lg:sticky lg:top-[84px]">
            <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
              Receipt
            </p>
            <h2 class="mt-3 font-display text-[2.2rem] uppercase leading-none text-paper">
              {{ orderNumber }}
            </h2>

            <dl class="mt-6 space-y-0 border-t border-white/15">
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Placed
                </dt>
                <dd class="m-0 text-right font-mono text-[10px] text-paper">
                  {{ placedAt }}
                </dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Email
                </dt>
                <dd class="m-0 max-w-[60%] truncate text-right font-mono text-[10px] text-paper">
                  {{ order.email }}
                </dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Status
                </dt>
                <dd class="m-0 font-mono text-sm text-paper">
                  {{ statusLabel }}
                </dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Subtotal / {{ currency }}
                </dt>
                <dd class="m-0 font-mono text-sm text-paper">
                  {{ money(order.subtotal) }}
                </dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Digital delivery
                </dt>
                <dd class="m-0 font-mono text-sm text-paper">
                  {{ order.shipping_total > 0 ? money(order.shipping_total) : "Free" }}
                </dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Tax
                </dt>
                <dd class="m-0 font-mono text-sm text-paper">
                  {{ money(order.tax_total) }}
                </dd>
              </div>
              <div class="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                <dt class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">
                  Total / {{ currency }}
                </dt>
                <dd class="m-0 font-display text-[2rem] leading-none text-paper">
                  {{ money(order.total) }}
                </dd>
              </div>
            </dl>

            <div class="mt-6 flex flex-col gap-3">
              <NuxtLink
                to="/beats"
                class="inline-flex h-12 w-full items-center justify-center gap-2 bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:bg-paper"
              >
                Keep browsing beats
                <Icon
                  name="lucide:arrow-right"
                  class="size-4"
                  aria-hidden="true"
                />
              </NuxtLink>
              <NuxtLink
                to="/"
                class="inline-flex h-12 w-full items-center justify-center border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
              >
                Back home
              </NuxtLink>
            </div>

            <p class="mt-5 border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-smoke">
              Need rights details?
              <NuxtLink
                to="/terms-and-conditions"
                class="text-paper underline decoration-accent/60 underline-offset-4 hover:text-accent"
              >
                Read license terms
              </NuxtLink>
            </p>
          </div>
        </aside>
      </div>
    </StoreContainer>
  </div>
</template>
