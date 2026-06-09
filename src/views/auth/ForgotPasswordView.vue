<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';

const email = ref('');
const submitted = ref(false);
</script>

<template>
  <form class="w-full max-w-md rounded-lg bg-white p-6 shadow-soft" @submit.prevent="submitted = true">
    <h1 class="text-2xl font-semibold text-ink-900">Forgot password</h1>
    <p class="mt-2 text-sm text-ink-500">Enter your email and HR admin will receive a reset request.</p>
    <p v-if="submitted" class="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Reset request submitted.</p>
    <label class="mt-6 block">
      <span class="text-sm font-medium text-ink-700">Email</span>
      <input v-model="email" class="field mt-1" type="email" required />
    </label>
    <button class="btn-primary mt-6 w-full" type="submit">Send reset request</button>
    <RouterLink class="mt-4 block text-center text-sm font-semibold text-brand-700" to="/login">Back to login</RouterLink>
  </form>
</template>
