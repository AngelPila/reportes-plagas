import { useEffect, useState } from 'react';

type Unsubscribe = () => void;

/**
 * Escucha datos en vivo de un repositorio.
 *   const { data, loading, error } = useLive((on, err) => watchClients(companyId, on, err), [companyId]);
 */
export function useLive<T>(
  subscribe: (onData: (d: T) => void, onError: (e: Error) => void) => Unsubscribe | undefined,
  deps: unknown[]
) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsub = subscribe(
      (d) => {
        setData(d);
        setLoading(false);
      },
      (e) => {
        setError(e);
        setLoading(false);
      }
    );
    return () => unsub?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}
