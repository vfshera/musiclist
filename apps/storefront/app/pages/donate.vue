<script setup lang="ts">
import type { DonationProcessor } from "#shared/types";

definePageMeta({
  name: "donate",
  layout: "default",
});

useSeo("Donation", "Support Musiclist. Leave a small tip to keep the crate stocked.");

const toast = useToast();
const { confirm } = useConfirm();

const amount = ref(2);
const email = ref("");
const phone = ref("");
const submitting = ref(false);

function validPhone(value: string) {
  return /^254[71]\d{8}$/.test(value.trim());
}

function payPalNotice() {
  toast.info("PayPal checkout is not connected in this preview.");
}

async function donateVia(processor: DonationProcessor) {
  if (!amount.value || amount.value < 2) {
    toast.error("Minimum Donation Is $2");
    return;
  }

  if (processor === "mpesa" && !validPhone(phone.value)) {
    toast.error("Ensure The Phonenumber Is As 254XXXXXXXXX");
    return;
  }

  const finalAmount = processor === "mpesa" ? amount.value * 105 : amount.value;
  const currency = processor === "mpesa" ? "KES" : "USD";
  const method = processor === "mpesa" ? "M-PESA" : "PayPal";
  const info
    = processor === "mpesa" ? `Number +${phone.value}` : `Email ${email.value}`;

  const confirmed = await confirm({
    title: "Donation",
    text: `Donate ${finalAmount} ${currency} via ${method} ${info}?`,
    icon: "question",
    confirmText: "Yes, Proceed!",
  });

  if (!confirmed) return;

  submitting.value = true;

  try {
    const message = await donate({
      amount: amount.value,
      processor,
      email: email.value,
      phone: phone.value,
    });
    toast.success(message);
  }
  catch {
    toast.error("Donation Failed. Please Try Again!");
  }
  finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen bg-ink pb-20 pt-[60px] text-paper">
    <StoreContainer class="py-10 md:py-16">
      <nav
        aria-label="Breadcrumb"
        class="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-smoke"
      >
        <NuxtLink
          to="/"
          class="transition-colors duration-150 hover:text-paper"
        >Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-paper/70">Donate</span>
      </nav>

      <div class="mt-8 grid gap-8 border-b border-white/15 pb-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div>
          <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
            Support the room
          </p>
          <h1 class="mt-3 font-display text-[clamp(3rem,7vw,5.6rem)] uppercase leading-[0.88] text-paper">
            Keep the<br>
            crate stocked.
          </h1>
        </div>
        <p class="m-0 max-w-[42ch] text-sm leading-relaxed text-paper/65 lg:pb-1">
          If a beat, kit, or note helped the session, you can leave a tip. Small support keeps the work moving.
        </p>
      </div>

      <div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
        <div class="border border-white/15 bg-ink-2 p-5 md:p-6">
          <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">
            Donation
          </p>
          <h2 class="mt-3 font-display text-[2.2rem] uppercase leading-none text-paper">
            Leave a tip
          </h2>
          <p class="mt-4 max-w-[40ch] text-sm leading-relaxed text-paper/65">
            Choose an amount, add your details, then pick a payment method. Minimum donation is $2.
          </p>

          <div class="mt-8 space-y-5 border-t border-white/10 pt-6">
            <div class="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
              <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">Minimum</span>
              <span class="font-display text-2xl leading-none text-paper">$2 USD</span>
            </div>
            <div class="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
              <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">PayPal</span>
              <span class="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/70">Preview only</span>
            </div>
            <div class="flex items-baseline justify-between gap-4">
              <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">M-PESA</span>
              <span class="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/70">254XXXXXXXXX</span>
            </div>
          </div>
        </div>

        <div class="min-w-0">
          <form
            class="space-y-5"
            @submit.prevent
          >
            <div>
              <label
                for="amount"
                class="mb-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-smoke"
              >
                Amount (USD $)
              </label>
              <input
                id="amount"
                v-model.number="amount"
                type="number"
                min="2"
                step="1"
                placeholder="Donation Amount..."
                title="Donation is expressed in USD$. Minimum Amount 2$"
                name="amount"
                required
                class="h-12 w-full border border-white/20 bg-ink-2 px-4 text-sm text-paper placeholder:text-paper/35 focus-visible:outline-accent"
              >
            </div>

            <div>
              <label
                for="email"
                class="mb-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-smoke"
              >
                Email
              </label>
              <input
                id="email"
                v-model="email"
                type="email"
                pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                title="The email must be valid, like abc@xyz.com"
                placeholder="Your Email Address..."
                name="email"
                required
                class="h-12 w-full border border-white/20 bg-ink-2 px-4 text-sm text-paper placeholder:text-paper/35 focus-visible:outline-accent"
              >
            </div>

            <div>
              <label
                for="phone"
                class="mb-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-smoke"
              >
                M-PESA No.
              </label>
              <input
                id="phone"
                v-model="phone"
                type="tel"
                placeholder="Phone ie 254******* ignore + (plus)"
                pattern="[0-9]{9,15}"
                title="Phone is expressed in International Format"
                name="phone"
                class="h-12 w-full border border-white/20 bg-ink-2 px-4 text-sm text-paper placeholder:text-paper/35 focus-visible:outline-accent"
              >
              <p class="mt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-smoke">
                Needed for M-PESA. Format: 254XXXXXXXXX
              </p>
            </div>
          </form>

          <div class="mt-10 border-t border-white/15 pt-6">
            <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-smoke">
              Donate via
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="button"
                class="inline-flex min-h-14 items-center justify-center border border-white/20 bg-paper px-5 transition-colors duration-150 hover:border-accent"
                aria-label="Donate with PayPal"
                @click="payPalNotice"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="150"
                  height="35"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    fill="#253B80"
                    d="M46.211 6.749h-6.839a.95.95 0 0 0-.939.802l-2.766 17.537a.57.57 0 0 0 .564.658h3.265a.95.95 0 0 0 .939-.803l.746-4.73a.95.95 0 0 1 .938-.803h2.165c4.505 0 7.105-2.18 7.784-6.5.306-1.89.013-3.375-.872-4.415-.972-1.142-2.696-1.746-4.985-1.746zM47 13.154c-.374 2.454-2.249 2.454-4.062 2.454h-1.032l.724-4.583a.57.57 0 0 1 .563-.481h.473c1.235 0 2.4 0 3.002.704.359.42.469 1.044.332 1.906zM66.654 13.075h-3.275a.57.57 0 0 0-.563.481l-.145.916-.229-.332c-.709-1.029-2.29-1.373-3.868-1.373-3.619 0-6.71 2.741-7.312 6.586-.313 1.918.132 3.752 1.22 5.031.998 1.176 2.426 1.666 4.125 1.666 2.916 0 4.533-1.875 4.533-1.875l-.146.91a.57.57 0 0 0 .562.66h2.95a.95.95 0 0 0 .939-.803l1.77-11.209a.568.568 0 0 0-.561-.658zm-4.565 6.374c-.316 1.871-1.801 3.127-3.695 3.127-.951 0-1.711-.305-2.199-.883-.484-.574-.668-1.391-.514-2.301.295-1.855 1.805-3.152 3.67-3.152.93 0 1.686.309 2.184.892.499.589.697 1.411.554 2.317zM84.096 13.075h-3.291a.954.954 0 0 0-.787.417l-4.539 6.686-1.924-6.425a.953.953 0 0 0-.912-.678h-3.234a.57.57 0 0 0-.541.754l3.625 10.638-3.408 4.811a.57.57 0 0 0 .465.9h3.287a.949.949 0 0 0 .781-.408l10.946-15.8a.57.57 0 0 0-.468-.895z"
                  />
                  <path
                    fill="#179BD7"
                    d="M94.992 6.749h-6.84a.95.95 0 0 0-.938.802l-2.766 17.537a.569.569 0 0 0 .562.658h3.51a.665.665 0 0 0 .656-.562l.785-4.971a.95.95 0 0 1 .938-.803h2.164c4.506 0 7.105-2.18 7.785-6.5.307-1.89.012-3.375-.873-4.415-.971-1.142-2.694-1.746-4.983-1.746zm.789 6.405c-.373 2.454-2.248 2.454-4.062 2.454h-1.031l.725-4.583a.568.568 0 0 1 .562-.481h.473c1.234 0 2.4 0 3.002.704.359.42.468 1.044.331 1.906zM115.434 13.075h-3.273a.567.567 0 0 0-.562.481l-.145.916-.23-.332c-.709-1.029-2.289-1.373-3.867-1.373-3.619 0-6.709 2.741-7.311 6.586-.312 1.918.131 3.752 1.219 5.031 1 1.176 2.426 1.666 4.125 1.666 2.916 0 4.533-1.875 4.533-1.875l-.146.91a.57.57 0 0 0 .564.66h2.949a.95.95 0 0 0 .938-.803l1.771-11.209a.571.571 0 0 0-.565-.658zm-4.565 6.374c-.314 1.871-1.801 3.127-3.695 3.127-.949 0-1.711-.305-2.199-.883-.484-.574-.666-1.391-.514-2.301.297-1.855 1.805-3.152 3.67-3.152.93 0 1.686.309 2.184.892.501.589.699 1.411.554 2.317zM119.295 7.23l-2.807 17.858a.569.569 0 0 0 .562.658h2.822c.469 0 .867-.34.939-.803l2.768-17.536a.57.57 0 0 0-.562-.659h-3.16a.571.571 0 0 0-.562.482z"
                  />
                  <path
                    fill="#253B80"
                    d="M7.266 29.154l.523-3.322-1.165-.027H1.061L4.927 1.292a.316.316 0 0 1 .314-.268h9.38c3.114 0 5.263.648 6.385 1.927.526.6.861 1.227 1.023 1.917.17.724.173 1.589.007 2.644l-.012.077v.676l.526.298a3.69 3.69 0 0 1 1.065.812c.45.513.741 1.165.864 1.938.127.795.085 1.741-.123 2.812-.24 1.232-.628 2.305-1.152 3.183a6.547 6.547 0 0 1-1.825 2c-.696.494-1.523.869-2.458 1.109-.906.236-1.939.355-3.072.355h-.73c-.522 0-1.029.188-1.427.525a2.21 2.21 0 0 0-.744 1.328l-.055.299-.924 5.855-.042.215c-.011.068-.03.102-.058.125a.155.155 0 0 1-.096.035H7.266z"
                  />
                  <path
                    fill="#179BD7"
                    d="M23.048 7.667c-.028.179-.06.362-.096.55-1.237 6.351-5.469 8.545-10.874 8.545H9.326c-.661 0-1.218.48-1.321 1.132L6.596 26.83l-.399 2.533a.704.704 0 0 0 .695.814h4.881c.578 0 1.069-.42 1.16-.99l.048-.248.919-5.832.059-.32c.09-.572.582-.992 1.16-.992h.73c4.729 0 8.431-1.92 9.513-7.476.452-2.321.218-4.259-.978-5.622a4.667 4.667 0 0 0-1.336-1.03z"
                  />
                  <path
                    fill="#222D65"
                    d="M21.754 7.151a9.757 9.757 0 0 0-1.203-.267 15.284 15.284 0 0 0-2.426-.177h-7.352a1.172 1.172 0 0 0-1.159.992L8.05 17.605l-.045.289a1.336 1.336 0 0 1 1.321-1.132h2.752c5.405 0 9.637-2.195 10.874-8.545.037-.188.068-.371.096-.55a6.594 6.594 0 0 0-1.017-.429 9.045 9.045 0 0 0-.277-.087z"
                  />
                  <path
                    fill="#253B80"
                    d="M9.614 7.699a1.169 1.169 0 0 1 1.159-.991h7.352c.871 0 1.684.057 2.426.177a9.757 9.757 0 0 1 1.481.353c.365.121.704.264 1.017.429.368-2.347-.003-3.945-1.272-5.392C20.378.682 17.853 0 14.622 0h-9.38c-.66 0-1.223.48-1.325 1.133L.01 25.898a.806.806 0 0 0 .795.932h5.791l1.454-9.225 1.564-9.906z"
                  />
                </svg>
              </button>

              <button
                type="button"
                class="inline-flex min-h-14 items-center justify-center border border-white/20 bg-[#f3ead8] px-5 transition-colors duration-150 hover:border-accent disabled:cursor-wait disabled:opacity-60"
                :disabled="submitting"
                aria-label="Donate with M-PESA"
                @click="donateVia('mpesa')"
              >
                <img
                  src="/storage/site-img/mpesa.svg"
                  height="40"
                  width="120"
                  alt="M-PESA"
                  class="h-10 w-auto"
                >
              </button>
            </div>

            <p class="mt-5 font-mono text-[8px] uppercase tracking-[0.1em] leading-relaxed text-smoke">
              M-PESA uses the phone number above. PayPal is not connected in this preview.
            </p>
          </div>
        </div>
      </div>
    </StoreContainer>
  </div>
</template>
