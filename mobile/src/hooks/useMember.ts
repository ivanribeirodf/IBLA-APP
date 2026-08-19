import { useQuery } from "@tanstack/react-query";
import { getMember } from "../services/members";

/** Detalhes de um membro específico do diretório. */
export function useMember(id: string) {
  return useQuery({
    queryKey: ["members", "detail", id],
    queryFn: () => getMember(id),
  });
}