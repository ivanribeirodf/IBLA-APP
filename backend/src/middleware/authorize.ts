import { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import type { Role } from "../generated/prisma/client";

/**
 * Restringe uma rota a determinados papéis. Deve ser usado depois de
 * `authenticate`, que é quem preenche `req.user`.
 *
 * Exemplo: router.delete("/:id", authenticate, authorize("ADMIN"), handler)
 */
export function authorize(...allowedRoles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError(401, "UNAUTHORIZED", "Autenticação necessária."));
      return;
    }

    if (!allowedRoles.includes(req.user.papel)) {
      next(
        new AppError(
          403,
          "FORBIDDEN",
          "Você não tem permissão para acessar este recurso.",
        ),
      );
      return;
    }

    next();
  };
}
