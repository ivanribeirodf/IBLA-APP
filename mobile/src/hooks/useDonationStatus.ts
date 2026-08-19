import { useQuery } from "@tanstack/react-query";
import { listMyDonations } from "../services/donations";
import type { DonationStatus } from "../services/types";

/**
 * Fica de olho no status de uma doação recém-criada. Não existe
 * GET /donations/:id no backend — o status só muda via webhook assíncrono do
 * Mercado Pago — então consultamos a primeira página do histórico (a doação
 * mais recente sempre aparece lá) e procuramos pelo id.
 *
 * Faz polling a cada 5s enquanto ainda está PENDENTE, e para sozinho assim
 * que confirma (PAGO) ou expira — sem desperdiçar chamadas depois disso.
 * `refetch` também fica disponível pra um pull-to-refresh manual.
 */
export function useDonationStatus(donationId: string, initialStatus: DonationStatus) {
  return useQuery({
    queryKey: ["donations", "status", donationId],
    queryFn: async () => {
      const { data } = await listMyDonations(1);
      return data.find((donation) => donation.id === donationId)?.status ?? initialStatus;
    },
    initialData: initialStatus,
    refetchInterval: (query) => (query.state.data === "PENDENTE" ? 5000 : false),
  });
}