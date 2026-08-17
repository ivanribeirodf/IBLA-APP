import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  createDonation,
  listDonations,
  listMyDonations,
  webhook,
} from "./donations.controller";

export const donationsRouter = Router();

// O webhook é chamado pelo Mercado Pago, não por um usuário logado — fica de
// fora do `authenticate`. A veracidade da notificação é garantida
// reconsultando o pagamento na API do Mercado Pago (ver donations.service.ts),
// não confiando no corpo recebido aqui.
donationsRouter.post("/webhook", webhook);

donationsRouter.post("/", authenticate, createDonation);
donationsRouter.get("/me", authenticate, listMyDonations);
donationsRouter.get("/", authenticate, authorize("ADMIN"), listDonations);
