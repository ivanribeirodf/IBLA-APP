import bcrypt from "bcrypt";
import request from "supertest";
import { app } from "../src/app";
import type { Role } from "../src/generated/prisma/client";
import { signAccessToken } from "../src/lib/jwt";
import { prisma } from "../src/lib/prisma";

/** Cliente Supertest apontando pro app Express — nunca sobe um servidor de
 * verdade nem uma porta, só invoca os handlers em memória. */
export function agent() {
  return request(app);
}

interface CreateTestUserOptions {
  nome?: string;
  email?: string;
  senha?: string;
  papel?: Role;
}

let userCounter = 0;

/**
 * Cria um usuário direto no banco (bypassando a rota pública de registro,
 * que sempre cria MEMBRO — ver `registerUser` no backend) — necessário pra
 * testar rotas que exigem ADMIN/LIDER. Devolve o usuário e um token JWT
 * válido pra ele, assinado do mesmo jeito que o login faz de verdade.
 */
export async function createTestUser(options: CreateTestUserOptions = {}) {
  userCounter += 1;
  const senha = options.senha ?? "senha12345";

  const user = await prisma.user.create({
    data: {
      nome: options.nome ?? "Usuário de Teste",
      email: options.email ?? `teste-${userCounter}@example.com`,
      senha: await bcrypt.hash(senha, 4), // custo baixo: testes não precisam da segurança de produção, só velocidade
      papel: options.papel ?? "MEMBRO",
    },
  });

  const token = signAccessToken(user);
  return { user, token, senha };
}