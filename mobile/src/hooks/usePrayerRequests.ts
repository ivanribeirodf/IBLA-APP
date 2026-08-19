import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import { listPrayerRequests } from "../services/prayerRequests";
import type { PaginatedResponse, PrayerRequest } from "../services/types";

export const prayerRequestsListKey = ["prayerRequests", "list"] as const;

/** Lista de pedidos de oração, mais recentes primeiro (já vem assim do backend). */
export function usePrayerRequests() {
  return useInfiniteQuery({
    queryKey: prayerRequestsListKey,
    queryFn: ({ pageParam }) => listPrayerRequests(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
  });
}

/**
 * Substitui um pedido específico em todas as páginas já carregadas da lista,
 * em vez de invalidar e refazer a busca inteira — evita um refetch de N
 * páginas só porque o usuário tocou em "orar por isso" numa delas.
 */
export function patchPrayerRequestInCache(
  queryClient: QueryClient,
  updated: PrayerRequest,
) {
  queryClient.setQueriesData<InfiniteData<PaginatedResponse<PrayerRequest>>>(
    { queryKey: prayerRequestsListKey },
    (cache) => {
      if (!cache) return cache;
      return {
        ...cache,
        pages: cache.pages.map((page) => ({
          ...page,
          data: page.data.map((pr) => (pr.id === updated.id ? updated : pr)),
        })),
      };
    },
  );
}