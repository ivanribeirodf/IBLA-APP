import bcrypt from "bcrypt";
import { AppError } from "../../errors/AppError";
import { signAccessToken } from "../../lib/jwt";
import { prisma } from "../../lib/prisma";
import type { User } from "../../generated/prisma/client";
import type { LoginInput, RegisterInput } from "./auth.schemas";

const SALT_ROUNDS = 10;

/** Remove o hash de senha antes de devolver o usuário para o cliente. */
function toPublicUser(user: User) {
  const { senha: _senha, ...publicUser } = user;
  return publicUser;
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    throw new AppError(
      409,
      "CONFLICT",
      "Já existe um usuário cadastrado com este e-mail.",
    );
  }

  const senhaHash = await bcrypt.hash(input.senha, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      nome: input.nome,
      email: input.email,
      senha: senhaHash,
      telefone: input.telefone,
      dataNascimento: input.dataNascimento,
      endereco: input.endereco,
      ministerio: input.ministerio,
      // `papel` não vem do cliente: todo cadastro público nasce como MEMBRO.
      // Promoção a LIDER/ADMIN é feita por um admin em outra rota.
    },
  });

  const token = signAccessToken(user);
  return { user: toPublicUser(user), token };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  // Mensagem genérica em ambos os casos para não revelar quais e-mails existem.
  const invalidCredentials = () =>
    new AppError(401, "UNAUTHORIZED", "E-mail ou senha inválidos.");

  if (!user) {
    throw invalidCredentials();
  }

  if (!user.ativo) {
    throw new AppError(401, "UNAUTHORIZED", "Usuário inativo.");
  }

  const senhaValida = await bcrypt.compare(input.senha, user.senha);
  if (!senhaValida) {
    throw invalidCredentials();
  }

  const token = signAccessToken(user);
  return { user: toPublicUser(user), token };
}
