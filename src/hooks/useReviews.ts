import { useState, useEffect } from 'react';
import { getProviderReviews } from '../services/reviewService';
import { Review } from '../types';

export function useReviews(providerId: string | undefined) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!providerId) return;
    setLoading(true);
    try {
      const data = await getProviderReviews(providerId);
      setReviews(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [providerId]);

  return { reviews, loading, refresh };
}
