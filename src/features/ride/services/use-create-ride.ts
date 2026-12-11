import { postRide } from '@/entities/ride/api/ride-api';
import type { CreateRideInput } from '@/entities/ride/model/ride-types';
import { useIdempotencyKey } from '@/shared/hooks/use-idempotency-key';
import { useMutation } from '@tanstack/react-query';

export function useCreateRide() {
  const idempotency = useIdempotencyKey<CreateRideInput>();

  return useMutation({
    mutationFn: (input: CreateRideInput) => postRide(input, idempotency.forPayload(input)),
    onSuccess: idempotency.clear,
  });
}
