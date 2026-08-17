import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  createPrayerRequest,
  deletePrayerRequest,
  listPrayerRequests,
  prayForRequest,
  updatePrayerRequestStatus,
} from "./prayerRequests.controller";

export const prayerRequestsRouter = Router();

// Todas as rotas de pedidos de oração exigem um usuário autenticado.
prayerRequestsRouter.use(authenticate);

prayerRequestsRouter.get("/", listPrayerRequests);
prayerRequestsRouter.post("/", createPrayerRequest);
prayerRequestsRouter.patch(
  "/:id/status",
  authorize("ADMIN", "LIDER"),
  updatePrayerRequestStatus,
);
// "Autor ou admin" depende do dono do recurso, resolvido no controller/service.
prayerRequestsRouter.delete("/:id", deletePrayerRequest);
prayerRequestsRouter.post("/:id/pray", prayForRequest);
