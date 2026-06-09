<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { useField, useForm } from 'vee-validate';
import { useAuthStore } from '@/stores/auth.store';
import { getApiError } from '@/services/api';
import { loginSchema } from '@/utils/validation';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const error = ref('');
const { handleSubmit } = useForm({
  validationSchema: loginSchema,
  initialValues: { email: 'admin.hr@example.com', password: 'ChangeMe123!', remember: true },
});
const { value: email, errorMessage: emailError } = useField<string>('email');
const { value: password, errorMessage: passwordError } = useField<string>('password');
const { value: remember } = useField<boolean>('remember');

const submit = handleSubmit(async (values) => {
  error.value = '';
  try {
    await auth.login(values as { email: string; password: string; remember: boolean });
    await router.push(String(route.query.redirect ?? '/dashboard'));
  } catch (err) {
    error.value = getApiError(err);
  }
});
</script>

<template>
  <form class="w-full max-w-md rounded-lg bg-white p-6 shadow-soft" @submit.prevent="submit">
    <h1 class="text-2xl font-semibold text-ink-900">Sign in</h1>
    <p class="mt-2 text-sm text-ink-500">Use your HR account to continue.</p>
    <p v-if="error" class="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ error }}</p>
    <label class="mt-6 block">
      <span class="text-sm font-medium text-ink-700">Email</span>
      <input v-model="email" class="field mt-1" type="email" />
      <span class="mt-1 block text-xs text-rose-600">{{ emailError }}</span>
    </label>
    <label class="mt-4 block">
      <span class="text-sm font-medium text-ink-700">Password</span>
      <input v-model="password" class="field mt-1" type="password" />
      <span class="mt-1 block text-xs text-rose-600">{{ passwordError }}</span>
    </label>
    <div class="mt-4 flex items-center justify-between">
      <label class="flex items-center gap-2 text-sm text-ink-600">
        <input v-model="remember" class="rounded border-ink-100 text-brand-600" type="checkbox" />
        Remember me
      </label>
      <RouterLink class="text-sm font-semibold text-brand-700" to="/forgot-password">Forgot password?</RouterLink>
    </div>
    <button class="btn-primary mt-6 w-full" :disabled="auth.loading" type="submit">Login</button>
  </form>
</template>
