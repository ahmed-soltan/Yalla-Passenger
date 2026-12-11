import { placesKey, savePlace } from "@/entities/account/api/account-api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useSavePlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: savePlace,
    onSuccess: () => qc.invalidateQueries({ queryKey: placesKey }),
  });
}
