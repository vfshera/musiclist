<script setup lang="ts">
definePageMeta({
  name: 'login',
  layout: 'auth',
  middleware: 'guest',
})

useSeo('Login')

const route = useRoute()
const auth = useAuthStore()
const toast = useToast()

const email = ref('tony@tonyonthetrack.test')
const password = ref('password')
const submitting = ref(false)

async function submit() {
  if (!email.value || !password.value) {
    toast.error('Enter Your Email And Password!')
    return
  }

  submitting.value = true

  try {
    await auth.login({ email: email.value, password: password.value })

    const redirect = route.query.redirect
    const target
      = typeof redirect === 'string'
        && redirect.startsWith('/')
        && !redirect.startsWith('//')
        ? redirect
        : '/admin'

    await navigateTo(target)
  }
  catch (error) {
    toast.error(
      error instanceof Error ? error.message : 'Login failed. Try again.',
    )
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-card">
    <h1 class="login-card__title">Admin Login</h1>
    <p class="login-card__subtitle">
      Sign in to manage beats, drumkits, blogs and the gallery.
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
        class="btn btn-primary btn-block login-card__submit"
        :disabled="submitting"
      >
        {{ submitting ? 'Signing in...' : 'Sign In' }}
      </button>
    </form>

    <p class="login-card__demo">
      Demo admin: <strong>tony@tonyonthetrack.test</strong><br>
      Any password works in mock mode.
    </p>

    <NuxtLink to="/" class="login-card__home">Back to the site</NuxtLink>
  </div>
</template>

<style scoped>
.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
}

.login-card__title {
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0 0 0.35rem;
  color: #111;
}

.login-card__subtitle {
  color: #777;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.login-card label {
  font-weight: 600;
  font-size: 0.85rem;
  color: #333;
}

.login-card__submit {
  margin-top: 0.5rem;
  padding: 0.65rem 1rem;
  font-weight: 700;
}

.login-card__demo {
  margin-top: 1.25rem;
  font-size: 0.8rem;
  color: #777;
  line-height: 1.5;
}

.login-card__home {
  display: inline-block;
  margin-top: 1rem;
  font-size: 0.85rem;
  color: #ff4500;
}
</style>
