import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

// Instância única do Prisma Client, reutilizada em toda a aplicação.
export const prisma = new PrismaClient({ adapter });
