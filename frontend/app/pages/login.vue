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
  <div class="rounded-xl bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
    <div>
      <h2 class="mb-2 text-[2rem] font-bold text-body">Admin Login</h2>
      <p class="mb-6 text-[0.8rem] text-[#666]">
        Demo account: <strong>{{ demoCredentials.email }}</strong>
        / <strong>{{ demoCredentials.password }}</strong>
      </p>

      <form class="flex flex-col gap-4" @submit.prevent="submit">
        <div>
          <label for="login-email" class="mb-1.5 block text-sm font-medium text-body">Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff] focus:shadow-[0_0_0_0.2rem_rgba(0,123,255,0.25)]"
            autocomplete="username"
            required
          >
        </div>

        <div>
          <label for="login-password" class="mb-1.5 block text-sm font-medium text-body">Password</label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            class="block w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-body outline-none focus:border-[#80bdff] focus:shadow-[0_0_0_0.2rem_rgba(0,123,255,0.25)]"
            autocomplete="current-password"
            required
          >
        </div>

        <button
          type="submit"
          class="mt-2 w-full cursor-pointer rounded border-0 bg-[#007bff] px-4 py-2.5 font-semibold text-white transition-colors hover:bg-[#0069d9] disabled:cursor-wait disabled:opacity-70"
          :disabled="submitting"
        >
          {{ submitting ? "Signing in..." : "Sign In" }}
        </button>
      </form>

      <NuxtLink to="/" class="mt-6 block text-center font-bold text-[#111] no-underline hover:underline">{{ site.name }}</NuxtLink>
    </div>
  </div>
</template>
