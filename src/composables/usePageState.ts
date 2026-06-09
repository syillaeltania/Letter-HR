import { ref } from 'vue';
import { getApiError } from '@/services/api';

export function usePageState() {
  const loading = ref(false);
  const error = ref('');

  async function execute(action: () => Promise<void>) {
    loading.value = true;
    error.value = '';
    try {
      await action();
    } catch (err) {
      error.value = getApiError(err);
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, execute };
}
