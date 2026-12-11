import { postParcel } from '@/entities/parcel/api/parcel-api';
import type { CreateParcelInput } from '@/entities/parcel/model/parcel-types';
import { useIdempotencyKey } from '@/shared/hooks/use-idempotency-key';
import { useMutation } from '@tanstack/react-query';

export function useCreateParcel() {
  const idempotency = useIdempotencyKey<CreateParcelInput>();

  return useMutation({
    mutationFn: (input: CreateParcelInput) => postParcel(input, idempotency.forPayload(input)),
    onSuccess: idempotency.clear,
  });
}
