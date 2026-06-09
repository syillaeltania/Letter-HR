import { ref } from 'vue';

export function createResourceState<T>() {
  const items = ref<T[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function run(action: () => Promise<void>) {
    loading.value = true;
    error.value = null;
    try {
      await action();
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to complete request';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return { items, loading, error, run };
}
