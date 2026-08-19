import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createPrayerRequest,
  type CreatePrayerRequestInput,
} from "../services/prayerRequests";
import { prayerRequestsListKey } from "./usePrayerRequests";

export function useCreatePrayerRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePrayerRequestInput) => createPrayerRequest(input),
    // Um pedido novo entra no topo da lista (mais recentes primeiro) — mais
    // simples invalidar e recarregar a primeira página do que remontar o
    // cache paginado à mão.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: prayerRequestsListKey });
    },
  });
}