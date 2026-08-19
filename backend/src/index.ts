import "dotenv/config";
import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";

async function main() {
  // Confirma que o Prisma consegue se conectar ao PostgreSQL antes de subir o servidor.
  await prisma.$connect();
  console.log("Conectado ao PostgreSQL via Prisma.");

  app.listen(env.PORT, () => {
    console.log(`Servidor rodando em http://localhost:${env.PORT}`);
  });
}

main().catch((error) => {
  console.error("Falha ao iniciar o servidor:", error);
  process.exit(1);
});