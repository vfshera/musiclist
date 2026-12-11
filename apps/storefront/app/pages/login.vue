<script setup lang="ts">
import { demoCredentials, site } from "#shared/site";
import { errorMessage } from "~/api/client";

definePageMeta({
  name: "login",
  layout: "auth",
  middleware: "guest",
});

useSeo("Login");

const route = useRoute();
const toast = useToast();
const { fetch: refreshSession } = useUserSession();

const email = ref(demoCredentials.email);
const password = ref(demoCredentials.password);
const submitting = ref(false);

async function submit() {
  if (!email.value || !password.value) {
    toast.error("Enter Your Email And Password!");
    return;
  }

  submitting.value = true;

  try {
    await $fetch("/api/auth/login", {
      method: "POST",
      body: {
        email: email.value,
        password: password.value,
      },
    });

    await refreshSession();

    const redirect = route.query.redirect;
    const target
      = typeof redirect === "string"
        && redirect.startsWith("/")
        && !redirect.startsWith("//")
        ? redirect
        : "/admin";

    await navigateTo(target);
  }
  catch (error) {
    toast.error(errorMessage(error, "Login failed. Try again."));
  }
  finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="border border-white/15 bg-ink-2 p-6 md:p-8">
    <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
      Admin access
    </p>
    <h1 class="mt-3 font-display text-[3rem] uppercase leading-[0.9] text-paper">
      Sign in.
    </h1>
    <p class="mt-4 text-sm leading-relaxed text-paper/60">
      Demo account:
      <span class="font-mono text-[11px] text-paper/85">{{ demoCredentials.email }}</span>
      /
      <span class="font-mono text-[11px] text-paper/85">{{ demoCredentials.password }}</span>
    </p>

    <form
      class="mt-8 space-y-5"
      @submit.prevent="submit"
    >
      <div>
        <label
          for="login-email"
          class="mb-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-smoke"
        >Email</label>
        <input
          id="login-email"
          v-model="email"
          type="email"
          class="h-12 w-full border border-white/20 bg-ink px-4 text-sm text-paper placeholder:text-paper/35 focus-visible:outline-accent"
          autocomplete="username"
          required
        >
      </div>

      <div>
        <label
          for="login-password"
          class="mb-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-smoke"
        >Password</label>
        <input
          id="login-password"
          v-model="password"
          type="password"
          class="h-12 w-full border border-white/20 bg-ink px-4 text-sm text-paper placeholder:text-paper/35 focus-visible:outline-accent"
          autocomplete="current-password"
          required
        >
      </div>

      <button
        type="submit"
        class="inline-flex h-12 w-full items-center justify-center bg-accent px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-150 hover:bg-paper disabled:cursor-wait disabled:opacity-70"
        :disabled="submitting"
      >
        {{ submitting ? "Signing in..." : "Sign In" }}
      </button>
    </form>

    <div class="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
      <NuxtLink
        to="/"
        class="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/60 transition-colors duration-150 hover:text-accent"
      >
        Back to store
      </NuxtLink>
      <span class="font-mono text-[9px] uppercase tracking-[0.12em] text-smoke">{{ site.name }}</span>
    </div>
  </div>
</template>
