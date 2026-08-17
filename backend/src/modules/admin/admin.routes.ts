import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

/**
 * Exemplo de rota administrativa protegida por papel. Futuras rotas de
 * administração (gestão de membros, eventos, etc.) devem seguir o mesmo
 * padrão: `authenticate` seguido de `authorize(...)`.
 */
export const adminRouter = Router();

adminRouter.get(
  "/ping",
  authenticate,
  authorize("ADMIN", "LIDER"),
  (req, res) => {
    res.status(200).json({ pong: true, user: req.user });
  },
);
