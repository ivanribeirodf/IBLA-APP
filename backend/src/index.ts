import "dotenv/config";
import cors from "cors";
import express, { Request, Response } from "express";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { adminRouter } from "./modules/admin/admin.routes";
import { announcementsRouter } from "./modules/announcements/announcements.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { donationsRouter } from "./modules/donations/donations.routes";
import { eventsRouter } from "./modules/events/events.routes";
import { membersRouter } from "./modules/members/members.routes";
import { prayerRequestsRouter } from "./modules/prayerRequests/prayerRequests.routes";
import { pushTokensRouter } from "./modules/pushTokens/pushTokens.routes";

const app = express();

// Libera CORS para qualquer origem: além do app nativo (que não é afetado
// por CORS), o Expo web e um eventual painel administrativo web precisam
// disso para conseguir chamar a API a partir do navegador. Não há cookies
// de sessão envolvidos (autenticação é via Bearer token), então uma política
// aberta aqui não expõe credenciais de terceiros. Se um domínio de produção
// específico precisar ser fixado depois, restrinja via `origin`.
app.use(cors());

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/members", membersRouter);
app.use("/events", eventsRouter);
app.use("/prayer-requests", prayerRequestsRouter);
app.use("/push-tokens", pushTokensRouter);
app.use("/announcements", announcementsRouter);
app.use("/donations", donationsRouter);
app.use("/admin", adminRouter);

// Devem ser os últimos middlewares registrados.
app.use(notFoundHandler);
app.use(errorHandler);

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
