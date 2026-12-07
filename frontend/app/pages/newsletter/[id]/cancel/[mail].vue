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
  <div class="flex min-h-screen items-center justify-center px-5 pt-[100px] pb-10">
    <div class="flex w-full max-w-[560px] flex-col items-center justify-between max-[760px]:max-w-none">
      <h2 class="text-center text-[2rem] font-bold text-body">Enter Email To Opt Out</h2>

      <form class="mt-2 w-full" @submit.prevent="optOut">
        <div class="mb-4">
          <label for="newsletter-email" class="mb-2 block text-lg text-body">Email</label>
          <input
            id="newsletter-email"
            v-model="email"
            type="email"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-lg text-body outline-none focus:border-[#80bdff] focus:shadow-[0_0_0_0.2rem_rgba(0,123,255,0.25)]"
            required
          >
        </div>

        <div class="flex justify-between gap-4">
          <button
            class="w-[40%] cursor-pointer rounded border-0 bg-[#007bff] px-0 py-2.5 text-lg font-bold text-white transition-colors hover:bg-[#0069d9] max-[760px]:w-[46%]"
            type="button"
            @click="resend"
          >
            No Code?
          </button>
          <button
            class="w-[40%] cursor-pointer rounded border-0 bg-[#28a745] px-0 py-2.5 text-lg font-bold text-white transition-colors hover:bg-[#218838] disabled:cursor-wait disabled:opacity-70 max-[760px]:w-[46%]"
            type="submit"
            :disabled="submitting"
          >
            {{ submitting ? 'Removing...' : 'Opt Out' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
