<script setup lang="ts">
definePageMeta({
  name: "newsletter-cancel",
  layout: "default",
});

useSeo("Cancel Newsletter");

const route = useRoute();
const toast = useToast();

const email = ref(String(route.params.mail ?? ""));
const submitting = ref(false);

async function optOut() {
  if (!email.value) {
    toast.error("Email Incorrect!");
    return;
  }

  submitting.value = true;

  try {
    const message = await unsubscribe(email.value);
    toast.success(message);
  }
  catch {
    toast.error("Could Not Remove This Email. Try Again!");
  }
  finally {
    submitting.value = false;
  }
}

function resend() {
  toast.info("A confirmation link would be emailed to this address.");
}
</script>

<template>
  <div class="min-h-screen bg-ink pb-20 pt-[60px] text-paper">
    <StoreContainer class="flex min-h-[calc(100vh-60px)] items-center py-10 md:py-16">
      <div class="mx-auto w-full max-w-[620px] border border-white/15 bg-ink-2 p-6 md:p-8">
        <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
          Newsletter
        </p>
        <h1 class="mt-3 font-display text-[clamp(2.6rem,7vw,4.5rem)] uppercase leading-[0.9] text-paper">
          Step out of<br>
          the list.
        </h1>
        <p class="mt-4 max-w-[42ch] text-sm leading-relaxed text-paper/65">
          Confirm your email address to unsubscribe. No hard feelings.
        </p>

        <form
          class="mt-8 space-y-5"
          @submit.prevent="optOut"
        >
          <div>
            <label
              for="newsletter-email"
              class="mb-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-smoke"
            >Email</label>
            <input
              id="newsletter-email"
              v-model="email"
              type="email"
              class="h-12 w-full border border-white/20 bg-ink px-4 text-sm text-paper placeholder:text-paper/35 focus-visible:outline-accent"
              required
            >
          </div>

          <div class="flex flex-col gap-3 sm:flex-row">
            <button
              class="inline-flex h-12 items-center justify-center border border-paper/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:border-accent hover:text-accent sm:flex-1"
              type="button"
              @click="resend"
            >
              No code?
            </button>
            <button
              class="inline-flex h-12 items-center justify-center bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:bg-paper disabled:cursor-wait disabled:opacity-70 sm:flex-1"
              type="submit"
              :disabled="submitting"
            >
              {{ submitting ? 'Removing...' : 'Opt out' }}
            </button>
          </div>
        </form>

        <NuxtLink
          to="/"
          class="mt-6 inline-flex font-mono text-[9px] uppercase tracking-[0.12em] text-paper/60 transition-colors duration-150 hover:text-accent"
        >
          Back to store
        </NuxtLink>
      </div>
    </StoreContainer>
  </div>
</template>
