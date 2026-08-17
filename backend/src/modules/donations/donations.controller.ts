import { Request, RequestHandler } from "express";
import { getCurrentUser } from "../../lib/currentUser";
import * as donationsService from "./donations.service";
import {
  createDonationSchema,
  listDonationsQuerySchema,
  listMyDonationsQuerySchema,
} from "./donations.schemas";

export const createDonation: RequestHandler = async (req, res) => {
  const input = createDonationSchema.parse(req.body);
  const requester = getCurrentUser(req);
  const donation = await donationsService.createDonation(input, requester.id, {
    nome: requester.nome,
    email: requester.email,
  });
  res.status(201).json({ donation });
};

export const listMyDonations: RequestHandler = async (req, res) => {
  const query = listMyDonationsQuerySchema.parse(req.query);
  const requester = getCurrentUser(req);
  const result = await donationsService.listMyDonations(requester.id, query);
  res.status(200).json(result);
};

export const listDonations: RequestHandler = async (req, res) => {
  const query = listDonationsQuerySchema.parse(req.query);
  const result = await donationsService.listDonations(query);
  res.status(200).json(result);
};

/**
 * Extrai o id do pagamento de uma notificação do Mercado Pago. Suporta o
 * formato atual (corpo JSON `{ type: "payment", data: { id } }`) e o legado
 * baseado em query string (`?topic=payment&id=...` /
 * `?type=payment&data.id=...`), que o Mercado Pago ainda envia em alguns
 * cenários.
 */
function extractPaymentId(req: Request): string | null {
  const type = req.body?.type ?? req.query.type ?? req.query.topic;
  if (type !== "payment") return null;

  const bodyId = req.body?.data?.id;
  if (bodyId) return String(bodyId);

  const queryId = req.query["data.id"] ?? req.query.id;
  return typeof queryId === "string" ? queryId : null;
}

export const webhook: RequestHandler = async (req, res) => {
  // O Mercado Pago espera uma resposta rápida e reenvia (com backoff) se não
  // receber 2xx — por isso sempre respondemos 200, mesmo quando não há nada
  // reconhecível para processar, e nunca deixamos essa rota lançar.
  const paymentId = extractPaymentId(req);
  if (paymentId) {
    await donationsService
      .handleWebhookNotification(paymentId)
      .catch((error) => {
        console.error("Erro ao processar webhook do Mercado Pago:", error);
      });
  }
  res.status(200).send();
};
