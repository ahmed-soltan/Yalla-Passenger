import { useCallback, useRef } from 'react';

let sequence = 0;

function createIdempotencyKey() {
  sequence += 1;
  return `order_${Date.now().toString(36)}_${sequence.toString(36)}_${Math.random()
    .toString(36)
    .slice(2)}`;
}

export function useIdempotencyKey<T>() {
  const current = useRef<{ fingerprint: string; key: string } | null>(null);

  const forPayload = useCallback((payload: T) => {
    const fingerprint = JSON.stringify(payload);
    if (fingerprint === undefined) {
      throw new Error('Cannot create an idempotency key for an unserializable payload.');
    }

    if (!current.current || current.current.fingerprint !== fingerprint) {
      current.current = { fingerprint, key: createIdempotencyKey() };
    }

    return current.current.key;
  }, []);

  const clear = useCallback(() => {
    current.current = null;
  }, []);

  return { forPayload, clear };
}
