import { useInfiniteQuery } from "@tanstack/react-query";
import { listMembers } from "../services/members";

/** Diretório de membros, paginado, com busca por nome. */
export function useMembers(search: string) {
  return useInfiniteQuery({
    queryKey: ["members", "list", { search }],
    queryFn: ({ pageParam }) => listMembers({ page: pageParam, search }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
  });
}