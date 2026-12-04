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
  <div class="login">
    <div class="login-card">
      <h2>Admin Login</h2>
      <p class="login-hint">
        Demo account: <strong>{{ demoCredentials.email }}</strong>
        / <strong>{{ demoCredentials.password }}</strong>
      </p>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="login-email">Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            class="form-control"
            autocomplete="username"
            required
          >
        </div>

        <div class="form-group">
          <label for="login-password">Password</label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            class="form-control"
            autocomplete="current-password"
            required
          >
        </div>

        <button
          type="submit"
          class="btn btn-primary btn-block"
          :disabled="submitting"
        >
          {{ submitting ? "Signing in…" : "Sign In" }}
        </button>
      </form>

      <NuxtLink to="/" class="login-home">{{ site.name }}</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.login {
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
}

.login-card h2 {
  margin-bottom: 0.5rem;
}

.login-hint {
  font-size: 0.8rem;
  color: #666;
}

.login-home {
  display: block;
  margin-top: 1.5rem;
  text-align: center;
  font-weight: bold;
  color: #111;
}
</style>
