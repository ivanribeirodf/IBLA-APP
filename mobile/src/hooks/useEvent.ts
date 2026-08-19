import { useQuery } from "@tanstack/react-query";
import { getEvent } from "../services/events";

/** Detalhes de um evento específico. `id` undefined (ex.: formulário em modo
 * de criação, sem evento existente ainda) desativa a busca. */
export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: ["events", "detail", id],
    queryFn: () => getEvent(id!),
    enabled: !!id,
  });
}