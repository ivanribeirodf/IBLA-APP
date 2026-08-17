import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { toPublicUser } from "../../lib/publicUser";
import type { AuthenticatedUser } from "../../types/express";
import type {
  ListMembersQuery,
  UpdateMemberAdminInput,
  UpdateMemberSelfInput,
} from "./members.schemas";

/** IDs de todos os membros ativos — usado para disparos de push em massa. */
export async function listActiveMemberIds(): Promise<string[]> {
  const members = await prisma.user.findMany({
    where: { ativo: true },
    select: { id: true },
  });
  return members.map((m) => m.id);
}

export async function listMembers(query: ListMembersQuery) {
  const { page, pageSize, search } = query;

  // O diretório só mostra membros ativos; contas desativadas ficam de fora.
  const where = {
    ativo: true,
    ...(search
      ? { nome: { contains: search, mode: "insensitive" as const } }
      : {}),
  };

  const [total, members] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { nome: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: members.map(toPublicUser),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getMemberById(id: string, requester: AuthenticatedUser) {
  const member = await prisma.user.findUnique({ where: { id } });
  if (!member) {
    throw new AppError(404, "NOT_FOUND", "Membro não encontrado.");
  }

  const isSelf = member.id === requester.id;
  const isAdmin = requester.papel === "ADMIN";

  // Membros desativados não aparecem para terceiros — só para si mesmos ou admin.
  if (!member.ativo && !isSelf && !isAdmin) {
    throw new AppError(404, "NOT_FOUND", "Membro não encontrado.");
  }

  return toPublicUser(member);
}

export async function updateMember(
  id: string,
  requester: AuthenticatedUser,
  input: UpdateMemberSelfInput | UpdateMemberAdminInput,
) {
  const member = await prisma.user.findUnique({ where: { id } });
  if (!member) {
    throw new AppError(404, "NOT_FOUND", "Membro não encontrado.");
  }

  const isSelf = member.id === requester.id;
  const isAdmin = requester.papel === "ADMIN";
  if (!isSelf && !isAdmin) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Você só pode editar o seu próprio perfil.",
    );
  }

  if (input.email && input.email !== member.email) {
    const emailEmUso = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (emailEmUso) {
      throw new AppError(
        409,
        "CONFLICT",
        "Já existe um usuário cadastrado com este e-mail.",
      );
    }
  }

  const updated = await prisma.user.update({ where: { id }, data: input });
  return toPublicUser(updated);
}

export async function deactivateMember(id: string) {
  const member = await prisma.user.findUnique({ where: { id } });
  if (!member) {
    throw new AppError(404, "NOT_FOUND", "Membro não encontrado.");
  }

  // Soft delete: nunca apaga o registro, só marca como inativo.
  const updated = await prisma.user.update({
    where: { id },
    data: { ativo: false },
  });
  return toPublicUser(updated);
}
