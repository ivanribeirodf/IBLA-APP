import { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import { verifyAccessToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";

/**
 * Valida o JWT enviado em `Authorization: Bearer <token>` e injeta o usuário
 * autenticado em `req.user`. Deve vir antes de `authorize` na cadeia de
 * middlewares de rotas protegidas.
 */
export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Token de autenticação não informado.",
      );
    }

    const token = header.slice("Bearer ".length);

    const payload = (() => {
      try {
        return verifyAccessToken(token);
      } catch {
        throw new AppError(401, "UNAUTHORIZED", "Token inválido ou expirado.");
      }
    })();

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.ativo) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Usuário não encontrado ou inativo.",
      );
    }

    req.user = {
      id: user.id,
      nome: user.nome,
      email: user.email,
      papel: user.papel,
    };
    next();
  } catch (error) {
    next(error);
  }
};
