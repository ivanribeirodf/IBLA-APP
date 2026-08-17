import { sendPushNotification } from "../../lib/push";
import { listActiveMemberIds } from "../members/members.service";
import type { CreateAnnouncementInput } from "./announcements.schemas";

/**
 * Aviso avulso: não é persistido (não há entidade Announcement), existe só
 * para disparar a notificação push. Diferente da notificação de novo
 * evento, aqui o `await` é intencional — a própria requisição É o envio, e
 * o admin quer saber quantos foram alcançados.
 */
export async function createAnnouncement(input: CreateAnnouncementInput) {
  const memberIds = await listActiveMemberIds();
  return sendPushNotification(memberIds, input.titulo, input.corpo, {
    type: "ANNOUNCEMENT",
  });
}
