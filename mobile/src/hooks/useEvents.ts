import { useInfiniteQuery } from "@tanstack/react-query";
import { listEvents, type EventsPeriodo } from "../services/events";

/** Lista de eventos, paginada, filtrada por futuros ou passados. */
export function useEvents(periodo: EventsPeriodo) {
  return useInfiniteQuery({
    queryKey: ["events", "list", { periodo }],
    queryFn: ({ pageParam }) => listEvents({ page: pageParam, periodo }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
  });
}