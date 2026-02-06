import { useState, useEffect, useCallback } from 'react';
import { getActiveProviders, getProvidersByArea } from '../services/providerService';
import { Provider } from '../types';

export function useProviders() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProviders = useCallback(async (serviceArea?: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = serviceArea
        ? await getProvidersByArea(serviceArea)
        : await getActiveProviders();
      setProviders(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch providers';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  return { providers, loading, error, fetchProviders };
}
