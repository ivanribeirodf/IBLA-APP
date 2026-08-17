import { getExpo } from "./expoClient";
import { prisma } from "./prisma";

// Ver o comentário em expoClient.ts sobre por que os tipos vêm assim em vez
// de um `import type { ... } from "expo-server-sdk"` estático.
type ExpoPushMessage = import(
  "expo-server-sdk",
  { with: { "resolution-mode": "import" } }
).ExpoPushMessage;
type ExpoPushTicket = import(
  "expo-server-sdk",
  { with: { "resolution-mode": "import" } }
).ExpoPushTicket;

export interface SendPushNotificationResult {
  enviados: number;
  tokensInvalidosRemovidos: number;
}

/**
 * Envia uma notificação push para os usuários informados (todos os tokens
 * Expo registrados para eles) e devolve um resumo do envio.
 *
 * Nunca lança erro — falhas de rede/Expo são apenas logadas, resultando em
 * `enviados: 0`, para que quem chama (com ou sem `await`) nunca quebre por
 * causa de uma falha no envio de push.
 *
 * Tokens que a Expo reporta como `DeviceNotRegistered` (app desinstalado,
 * token expirado/inválido) são removidos do banco automaticamente.
 */
export async function sendPushNotification(
  userIds: string[],
  titulo: string,
  corpo: string,
  dados?: Record<string, unknown>,
): Promise<SendPushNotificationResult> {
  if (userIds.length === 0) {
    return { enviados: 0, tokensInvalidosRemovidos: 0 };
  }

  try {
    const pushTokens = await prisma.pushToken.findMany({
      where: { userId: { in: userIds } },
      select: { expoPushToken: true },
    });
    if (pushTokens.length === 0) {
      return { enviados: 0, tokensInvalidosRemovidos: 0 };
    }

    const messages: ExpoPushMessage[] = pushTokens.map(({ expoPushToken }) => ({
      to: expoPushToken,
      title: titulo,
      body: corpo,
      data: dados,
    }));

    const expo = await getExpo();
    const tickets: ExpoPushTicket[] = [];
    for (const chunk of expo.chunkPushNotifications(messages)) {
      try {
        tickets.push(...(await expo.sendPushNotificationsAsync(chunk)));
      } catch (error) {
        console.error("Falha ao enviar lote de notificações push:", error);
      }
    }

    const tokensParaRemover = new Set<string>();
    let enviados = 0;
    for (const ticket of tickets) {
      if (ticket.status === "ok") {
        enviados += 1;
        continue;
      }
      if (ticket.details?.error === "DeviceNotRegistered") {
        const token = ticket.details.expoPushToken;
        if (token) tokensParaRemover.add(token);
      } else {
        console.error("Erro ao enviar push:", ticket.message, ticket.details);
      }
    }

    if (tokensParaRemover.size > 0) {
      await prisma.pushToken.deleteMany({
        where: { expoPushToken: { in: [...tokensParaRemover] } },
      });
    }

    return {
      enviados,
      tokensInvalidosRemovidos: tokensParaRemover.size,
    };
  } catch (error) {
    console.error("Falha ao notificar usuários via push:", error);
    return { enviados: 0, tokensInvalidosRemovidos: 0 };
  }
}
