import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import type { AuthenticatedUser } from "../../types/express";
import type {
  CreatePrayerRequestInput,
  ListPrayerRequestsQuery,
} from "./prayerRequests.schemas";

const autorSelect = { id: true, nome: true } as const;

type PrayerRequestWithRelations = Prisma.PrayerRequestGetPayload<{
  include: { autor: { select: typeof autorSelect }; interacoes: true };
}>;

/**
 * Formata um pedido de oração para resposta: oculta o autor quando
 * `anonimo` é true (para todo mundo, sem exceção) e informa se o
 * `requesterId` já orou por ele.
 */
function toPrayerRequestResponse(
  pr: PrayerRequestWithRelations,
  requesterId: string,
) {
  const { autor, interacoes, autorId: _autorId, ...rest } = pr;
  return {
    ...rest,
    autor: pr.anonimo ? null : autor,
    jaOrei: interacoes.some((i) => i.userId === requesterId),
  };
}

export async function listPrayerRequests(
  query: ListPrayerRequestsQuery,
  requesterId: string,
) {
  const { page, pageSize, status } = query;
  const where = status ? { status } : {};

  const [total, prayerRequests] = await Promise.all([
    prisma.prayerRequest.count({ where }),
    prisma.prayerRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        autor: { select: autorSelect },
        interacoes: { where: { userId: requesterId } },
      },
    }),
  ]);

  return {
    data: prayerRequests.map((pr) => toPrayerRequestResponse(pr, requesterId)),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function createPrayerRequest(
  input: CreatePrayerRequestInput,
  autorId: string,
) {
  const created = await prisma.prayerRequest.create({
    data: {
      titulo: input.titulo,
      descricao: input.descricao,
      anonimo: input.anonimo,
      autorId,
    },
    include: {
      autor: { select: autorSelect },
      interacoes: { where: { userId: autorId } },
    },
  });

  return toPrayerRequestResponse(created, autorId);
}

export async function updatePrayerRequestStatus(
  id: string,
  status: "ABERTO" | "RESPONDIDO",
  requesterId: string,
) {
  const exists = await prisma.prayerRequest.findUnique({ where: { id } });
  if (!exists) {
    throw new AppError(404, "NOT_FOUND", "Pedido de oração não encontrado.");
  }

  const updated = await prisma.prayerRequest.update({
    where: { id },
    data: { status },
    include: {
      autor: { select: autorSelect },
      interacoes: { where: { userId: requesterId } },
    },
  });

  return toPrayerRequestResponse(updated, requesterId);
}

export async function deletePrayerRequest(
  id: string,
  requester: AuthenticatedUser,
) {
  const prayerRequest = await prisma.prayerRequest.findUnique({
    where: { id },
  });
  if (!prayerRequest) {
    throw new AppError(404, "NOT_FOUND", "Pedido de oração não encontrado.");
  }

  const isAutor = prayerRequest.autorId === requester.id;
  const isAdmin = requester.papel === "ADMIN";
  if (!isAutor && !isAdmin) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Apenas o autor ou um admin podem remover este pedido.",
    );
  }

  await prisma.prayerRequest.delete({ where: { id } });
}

export async function prayForRequest(id: string, requesterId: string) {
  const prayerRequest = await prisma.prayerRequest.findUnique({
    where: { id },
  });
  if (!prayerRequest) {
    throw new AppError(404, "NOT_FOUND", "Pedido de oração não encontrado.");
  }

  try {
    await prisma.$transaction([
      prisma.prayerInteraction.create({
        data: { prayerRequestId: id, userId: requesterId },
      }),
      prisma.prayerRequest.update({
        where: { id },
        data: { prayingCount: { increment: 1 } },
      }),
    ]);
  } catch (error) {
    // Constraint única (prayerRequestId, userId) barrando um segundo "orar".
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(
        409,
        "CONFLICT",
        "Você já orou por este pedido.",
      );
    }
    throw error;
  }

  const updated = await prisma.prayerRequest.findUniqueOrThrow({
    where: { id },
    include: {
      autor: { select: autorSelect },
      interacoes: { where: { userId: requesterId } },
    },
  });

  return toPrayerRequestResponse(updated, requesterId);
}
