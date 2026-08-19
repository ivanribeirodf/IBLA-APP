import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMember, type UpdateOwnProfileInput } from "../services/members";
import type { Member } from "../services/types";

/** Edita um membro (hoje, só o próprio perfil — ver PUT /members/:id). */
export function useUpdateMember(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateOwnProfileInput) => updateMember(id, input),
    onSuccess: (updated: Member) => {
      queryClient.setQueryData(["members", "detail", id], updated);
      // A lista pode estar mostrando nome/dados antigos — invalida pra
      // refletir a mudança na próxima vez que for exibida.
      void queryClient.invalidateQueries({ queryKey: ["members", "list"] });
    },
  });
}