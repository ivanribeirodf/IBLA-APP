import { AppError } from "../../errors/AppError";
import { isExpoPushToken } from "../../lib/expoClient";
import { prisma } from "../../lib/prisma";

/**
 * Registra o token Expo do usuário logado. Usa upsert pela unicidade do
 * token: reabrir o app manda o mesmo token de novo (não deve duplicar), e um
 * token que trocou de dono (reinstalação em outro aparelho/conta) é
 * realocado para o novo usuário.
 */
export async function registerPushToken(userId: string, expoPushToken: string) {
  if (!(await isExpoPushToken(expoPushToken))) {
    throw new AppError(400, "VALIDATION_ERROR", "Token push inválido.");
  }

  return prisma.pushToken.upsert({
    where: { expoPushToken },
    update: { userId },
    create: { userId, expoPushToken },
  });
}
