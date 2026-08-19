import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createDonation } from "../services/donations";
import { myDonationsListKey } from "./useMyDonations";

export function useCreateDonation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (valor: number) => createDonation(valor),
    onSuccess: () => {
      // A nova doação (PENDENTE) já deve aparecer no histórico.
      void queryClient.invalidateQueries({ queryKey: myDonationsListKey });
    },
  });
}
