import { useEffect, useState } from 'react';
import type { Material } from '../types';

export function useMaterials(category?: string) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchMaterials = async () => {
      setLoading(true);
      setError('');
      try {
        const url = category ? `/api/materials?category=${category}` : '/api/materials';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Ma\'lumot yuklanmadi');
        const data = await res.json();
        if (!cancelled) setMaterials(data);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Xatolik');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchMaterials();
    return () => {
      cancelled = true;
    };
  }, [category]);

  return { materials, loading, error };
}
