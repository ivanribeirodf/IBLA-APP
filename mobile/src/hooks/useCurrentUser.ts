import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import type { User } from "../services/types";

/**
 * Dados do usuário logado via React Query, com o usuário já carregado pelo
 * `AuthContext` como valor inicial (evita um loading extra ao entrar na
 * tela de Perfil, por exemplo — só refaz a busca se marcado como stale).
 */
export function useCurrentUser() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const { data } = await api.get<{ user: User }>("/auth/me");
      return data.user;
    },
    enabled: !!user,
    initialData: user ?? undefined,
  });
}
