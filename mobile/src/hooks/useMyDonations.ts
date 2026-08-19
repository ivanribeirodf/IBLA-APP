import { useInfiniteQuery } from "@tanstack/react-query";
import { listMyDonations } from "../services/donations";

export const myDonationsListKey = ["donations", "me"] as const;

/** Histórico de doações do usuário logado, mais recentes primeiro. */
export function useMyDonations() {
  return useInfiniteQuery({
    queryKey: myDonationsListKey,
    queryFn: ({ pageParam }) => listMyDonations(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
  });
}
