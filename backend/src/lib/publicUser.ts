import type { User } from "../generated/prisma/client";

export type PublicUser = Omit<User, "senha">;

/** Remove o hash de senha antes de devolver o usuário para o cliente. */
export function toPublicUser(user: User): PublicUser {
  const { senha: _senha, ...publicUser } = user;
  return publicUser;
}
