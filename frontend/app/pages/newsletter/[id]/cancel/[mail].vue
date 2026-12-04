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
  <div class="cancel-news">
    <div class="news-form">
      <h2>Enter Email To Opt Out</h2>

      <form class="mt-2" @submit.prevent="optOut">
        <div class="form-group">
          <label for="newsletter-email">Email</label>
          <input
            id="newsletter-email"
            v-model="email"
            type="email"
            class="form-control"
            required
          >
        </div>

        <div class="form-group btns">
          <button class="btn btn-primary resend" type="button" @click="resend">
            No Code?
          </button>
          <button
            class="btn btn-success optout"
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

<style scoped>
.cancel-news {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 100px 20px 40px;
}

.news-form {
  width: 40%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
}

form {
  width: 100%;
}

label,
input {
  font-size: 18px;
}

.btns {
  display: flex;
  justify-content: space-between;
}

.resend,
.optout {
  width: 40%;
  padding: 10px 0;
  font-size: 18px;
  font-weight: bold;
}

@media (max-width: 760px) {
  .news-form {
    width: 92%;
  }

  .resend,
  .optout {
    width: 46%;
  }
}
</style>
