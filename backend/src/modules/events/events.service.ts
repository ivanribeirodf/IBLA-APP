import { AppError } from "../../errors/AppError";
import { sendPushNotification } from "../../lib/push";
import { prisma } from "../../lib/prisma";
import { listActiveMemberIds } from "../members/members.service";
import type { AuthenticatedUser } from "../../types/express";
import type { Event } from "../../generated/prisma/client";
import type {
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from "./events.schemas";

export async function listEvents(query: ListEventsQuery) {
  const { page, pageSize, periodo } = query;
  const now = new Date();

  const where =
    periodo === "futuros"
      ? { dataFim: { gte: now } }
      : periodo === "passados"
        ? { dataFim: { lt: now } }
        : {};

  // Próximos primeiro quando não filtrado ou "futuros"; mais recentes
  // primeiro quando "passados".
  const orderBy = { dataInicio: periodo === "passados" ? "desc" : "asc" } as const;

  const [total, events] = await Promise.all([
    prisma.event.count({ where }),
    prisma.event.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: events,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getEventById(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError(404, "NOT_FOUND", "Evento não encontrado.");
  }
  return event;
}

function formatEventNotificationBody(event: Pick<Event, "dataInicio" | "local">): string {
  const data = event.dataInicio.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const hora = event.dataInicio.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${data} às ${hora} · ${event.local}`;
}

export async function createEvent(
  input: CreateEventInput,
  criadoPorId: string,
) {
  const event = await prisma.event.create({
    data: { ...input, criadoPorId },
  });

  // Notificação em segundo plano: não usa `await` para não atrasar a
  // resposta, e `sendPushNotification` nunca rejeita (falhas só são logadas).
  void listActiveMemberIds()
    .then((memberIds) =>
      sendPushNotification(
        memberIds,
        `Novo evento: ${event.titulo}`,
        formatEventNotificationBody(event),
        { type: "NEW_EVENT", eventId: event.id },
      ),
    )
    .catch((error) =>
      console.error("Falha ao notificar novo evento:", error),
    );

  return event;
}

export async function updateEvent(
  id: string,
  requester: AuthenticatedUser,
  input: UpdateEventInput,
) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError(404, "NOT_FOUND", "Evento não encontrado.");
  }

  const isCreator = event.criadoPorId === requester.id;
  const isAdminOuLider =
    requester.papel === "ADMIN" || requester.papel === "LIDER";
  if (!isCreator && !isAdminOuLider) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Apenas admin, líder ou o criador do evento podem editá-lo.",
    );
  }

  const dataInicio = input.dataInicio ?? event.dataInicio;
  const dataFim = input.dataFim ?? event.dataFim;
  if (dataFim < dataInicio) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "dataFim deve ser igual ou posterior a dataInicio.",
    );
  }

  return prisma.event.update({ where: { id }, data: input });
}

export async function deleteEvent(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError(404, "NOT_FOUND", "Evento não encontrado.");
  }
  await prisma.event.delete({ where: { id } });
}
