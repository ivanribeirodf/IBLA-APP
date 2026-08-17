import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  deleteMember,
  getMember,
  listMembers,
  updateMember,
} from "./members.controller";

export const membersRouter = Router();

// Todas as rotas de membros exigem um usuário autenticado.
membersRouter.use(authenticate);

membersRouter.get("/", listMembers);
membersRouter.get("/:id", getMember);
// Regra "próprio perfil ou admin" é resolvida dentro do controller/service,
// pois depende do dono do recurso, não só do papel do requisitante.
membersRouter.put("/:id", updateMember);
membersRouter.delete("/:id", authorize("ADMIN"), deleteMember);
