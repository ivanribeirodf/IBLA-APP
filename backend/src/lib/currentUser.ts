import type { Request } from "express";
import { AppError } from "../errors/AppError";
import type { AuthenticatedUser } from "../types/express";

/**
 * Lê `req.user` de forma segura. Só deve ser chamado em rotas montadas
 * depois do middleware `authenticate`; se ele não rodou, falha com 401 em
 * vez de deixar passar um `undefined` silencioso.
 */
export function getCurrentUser(req: Request): AuthenticatedUser {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Autenticação necessária.");
  }
  return req.user;
}
