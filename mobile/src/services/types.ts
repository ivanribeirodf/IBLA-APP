/** Espelha o `AuthenticatedUser` retornado pelo backend (ver GET /auth/me). */
export interface User {
  id: string;
  nome: string;
  email: string;
  papel: "ADMIN" | "MEMBRO" | "LIDER";
}
