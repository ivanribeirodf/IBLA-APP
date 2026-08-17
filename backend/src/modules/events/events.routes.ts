import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  updateEvent,
} from "./events.controller";

export const eventsRouter = Router();

// Todas as rotas de eventos exigem um usuário autenticado.
eventsRouter.use(authenticate);

eventsRouter.get("/", listEvents);
eventsRouter.get("/:id", getEvent);
eventsRouter.post("/", authorize("ADMIN", "LIDER"), createEvent);
// "Admin/líder ou o criador" depende do dono do recurso, então essa parte da
// regra é resolvida dentro do controller/service, não aqui.
eventsRouter.put("/:id", updateEvent);
eventsRouter.delete("/:id", authorize("ADMIN", "LIDER"), deleteEvent);
