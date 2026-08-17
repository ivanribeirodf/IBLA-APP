import "dotenv/config";
import express, { Request, Response } from "express";
import { prisma } from "./lib/prisma";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

async function main() {
  // Confirma que o Prisma consegue se conectar ao PostgreSQL antes de subir o servidor.
  await prisma.$connect();
  console.log("Conectado ao PostgreSQL via Prisma.");

  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

main().catch((error) => {
  console.error("Falha ao iniciar o servidor:", error);
  process.exit(1);
});
