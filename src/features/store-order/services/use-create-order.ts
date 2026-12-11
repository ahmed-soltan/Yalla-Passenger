import { useMutation } from '@tanstack/react-query';

import { postOrder } from '@/entities/store-order/api/store-order-api';
import type { CreateOrderInput } from '@/entities/store-order/model/store-order-types';
import { useIdempotencyKey } from '@/shared/hooks/use-idempotency-key';

export function useCreateOrder() {
  const idempotency = useIdempotencyKey<CreateOrderInput>();

  return useMutation({
    mutationFn: (input: CreateOrderInput) => postOrder(input, idempotency.forPayload(input)),
    onSuccess: idempotency.clear,
  });
}
