import { AppError } from "../../errors/AppError";
import { mpPaymentClient } from "../../lib/mercadoPago";
import { prisma } from "../../lib/prisma";
import type { Donation } from "../../generated/prisma/client";
import type {
  CreateDonationInput,
  ListDonationsQuery,
  ListMyDonationsQuery,
} from "./donations.schemas";

/**
 * Mapeia o status retornado pelo Mercado Pago para o nosso enum. Nosso
 * schema só tem PENDENTE/PAGO/EXPIRADO, então "cancelled"/"rejected" caem
 * em EXPIRADO; qualquer outro status (pending, in_process, etc.) não altera
 * o registro — ainda está pendente/em processamento.
 */
function mapMercadoPagoStatus(
  mpStatus: string | undefined,
): "PAGO" | "EXPIRADO" | null {
  switch (mpStatus) {
    case "approved":
      return "PAGO";
    case "cancelled":
    case "rejected":
      return "EXPIRADO";
    default:
      return null;
  }
}

/** Divide um nome completo em primeiro/último nome para o payer do Mercado Pago. */
function splitName(nomeCompleto: string): {
  first_name: string;
  last_name: string;
} {
  const partes = nomeCompleto.trim().split(/\s+/);
  return {
    first_name: partes[0] ?? nomeCompleto,
    last_name: partes.length > 1 ? partes.slice(1).join(" ") : partes[0]!,
  };
}

// Listas omitem o QR code em base64 (pode ter alguns KB) — só é útil para a
// cobrança recém-criada, que o app já tem em mãos.
function toDonationSummary(donation: Donation) {
  const { pixQrCode: _pixQrCode, ...summary } = donation;
  return summary;
}

export async function createDonation(
  input: CreateDonationInput,
  userId: string,
  requester: { nome: string; email: string },
) {
  let payment;
  try {
    payment = await mpPaymentClient.create({
      body: {
        transaction_amount: input.valor,
        description: "Doação - IBLA",
        payment_method_id: "pix",
        payer: {
          email: requester.email,
          ...splitName(requester.nome),
        },
      },
    });
  } catch (error) {
    console.error("Falha ao criar cobrança Pix no Mercado Pago:", error);
    throw new AppError(
      502,
      "PAYMENT_GATEWAY_ERROR",
      "Não foi possível gerar a cobrança Pix no momento. Tente novamente em instantes.",
    );
  }

  const transactionData = payment.point_of_interaction?.transaction_data;
  if (!payment.id || !transactionData?.qr_code || !transactionData.qr_code_base64) {
    console.error(
      "Resposta inesperada do Mercado Pago ao criar pagamento Pix:",
      payment,
    );
    throw new AppError(
      502,
      "PAYMENT_GATEWAY_ERROR",
      "Não foi possível gerar a cobrança Pix no momento. Tente novamente em instantes.",
    );
  }

  return prisma.donation.create({
    data: {
      userId,
      valor: input.valor,
      status: "PENDENTE",
      pixQrCode: transactionData.qr_code_base64,
      pixCopiaECola: transactionData.qr_code,
      gatewayTransactionId: String(payment.id),
    },
  });
}

export async function listMyDonations(
  userId: string,
  query: ListMyDonationsQuery,
) {
  const { page, pageSize } = query;
  const where = { userId };

  const [total, donations] = await Promise.all([
    prisma.donation.count({ where }),
    prisma.donation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: donations.map(toDonationSummary),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function listDonations(query: ListDonationsQuery) {
  const { page, pageSize, status, de, ate } = query;

  const where = {
    ...(status ? { status } : {}),
    ...(de || ate
      ? {
          createdAt: {
            ...(de ? { gte: de } : {}),
            ...(ate ? { lte: ate } : {}),
          },
        }
      : {}),
  };

  const [total, donations] = await Promise.all([
    prisma.donation.count({ where }),
    prisma.donation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { id: true, nome: true, email: true } } },
    }),
  ]);

  return {
    data: donations.map((d) => ({ ...toDonationSummary(d), user: d.user })),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

/**
 * Processa uma notificação de webhook do Mercado Pago. Nunca é chamado com
 * o status vindo direto do payload (que não é confiável — qualquer um pode
 * fazer POST nesse endpoint) — sempre reconsulta o pagamento na API do
 * Mercado Pago com nosso próprio access token antes de decidir o que fazer.
 */
export async function handleWebhookNotification(paymentId: string) {
  let payment;
  try {
    payment = await mpPaymentClient.get({ id: paymentId });
  } catch (error) {
    console.error(
      `Falha ao consultar pagamento ${paymentId} no Mercado Pago:`,
      error,
    );
    return;
  }

  const novoStatus = mapMercadoPagoStatus(payment.status);
  if (!novoStatus) return; // ainda pending/in_process — nada a fazer ainda

  const donation = await prisma.donation.findUnique({
    where: { gatewayTransactionId: paymentId },
  });
  if (!donation) return; // não é uma doação nossa — ignora

  if (donation.status === novoStatus) return; // idempotente: Mercado Pago reenvia notificações

  await prisma.donation.update({
    where: { id: donation.id },
    data: { status: novoStatus },
  });
}
