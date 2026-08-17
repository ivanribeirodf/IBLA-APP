import { prisma } from "./prisma";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
// Limite de mensagens por requisição imposto pela Expo Push API.
const EXPO_PUSH_BATCH_SIZE = 100;

interface ExpoPushMessage {
  to: string;
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
}

async function sendExpoPushBatch(messages: ExpoPushMessage[]): Promise<void> {
  if (messages.length === 0) return;

  try {
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
      },
      body: JSON.stringify(messages),
    });

    if (!response.ok) {
      console.error(
        `Falha ao enviar lote de push (HTTP ${response.status}):`,
        await response.text(),
      );
    }
  } catch (error) {
    console.error("Falha ao enviar lote de notificações push:", error);
  }
}

/**
 * Envia uma notificação push para todos os membros com token Expo
 * registrado. Nunca lança erro — falhas são apenas logadas, para que quem
 * chamar (tipicamente sem `await`) nunca tenha a resposta ao cliente afetada
 * por uma falha no envio de push.
 */
export async function notifyAllMembers(
  title: string,
  body: string,
  data?: Record<string, unknown>,
): Promise<void> {
  try {
    const tokens = await prisma.pushToken.findMany({
      select: { expoPushToken: true },
    });
    if (tokens.length === 0) return;

    const messages: ExpoPushMessage[] = tokens.map(({ expoPushToken }) => ({
      to: expoPushToken,
      title,
      body,
      data,
    }));

    const batches: ExpoPushMessage[][] = [];
    for (let i = 0; i < messages.length; i += EXPO_PUSH_BATCH_SIZE) {
      batches.push(messages.slice(i, i + EXPO_PUSH_BATCH_SIZE));
    }

    await Promise.all(batches.map(sendExpoPushBatch));
  } catch (error) {
    console.error("Falha ao notificar membros via push:", error);
  }
}
