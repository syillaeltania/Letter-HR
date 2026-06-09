<script setup lang="ts">
import { reactive, ref } from 'vue';

const form = reactive({ password: '', confirmPassword: '' });
const submitted = ref(false);
</script>

<template>
  <form class="w-full max-w-md rounded-lg bg-white p-6 shadow-soft" @submit.prevent="submitted = true">
    <h1 class="text-2xl font-semibold text-ink-900">Reset password</h1>
    <p class="mt-2 text-sm text-ink-500">Create a new secure password for your account.</p>
    <p v-if="submitted" class="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Password reset flow ready for backend token validation.</p>
    <label class="mt-6 block">
      <span class="text-sm font-medium text-ink-700">New password</span>
      <input v-model="form.password" class="field mt-1" type="password" required />
    </label>
    <label class="mt-4 block">
      <span class="text-sm font-medium text-ink-700">Confirm password</span>
      <input v-model="form.confirmPassword" class="field mt-1" type="password" required />
    </label>
    <button class="btn-primary mt-6 w-full" type="submit">Reset password</button>
  </form>
</template>
